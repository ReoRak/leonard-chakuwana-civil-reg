from rest_framework import serializers
from .models import Office, TimeSlot, Booking, DocumentRequest, Payment
from uuid import uuid4

# Payment Serializer
class PaymentSerializer(serializers.ModelSerializer):
    account_number = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = Payment
        fields = ["id", "user", "booking", "amount", "status", "reference", "provider", "meta", "created_at", "updated_at", "account_number"]
        read_only_fields = ["status", "created_at", "updated_at"]
        extra_kwargs = {"amount": {"required": False}, "provider": {"required": False}, "reference": {"required": False}}

    def create(self, validated_data):
        # Pop write-only field
        account_number = validated_data.pop("account_number", None)
        booking = validated_data.get("booking")

        # Compute amount from booking's documents if not provided
        amount = validated_data.get("amount", None)
        if amount is None:
            # Sum document prices; treat missing as 0
            docs = booking.documents.all() if booking else []
            total = sum([(d.price or 0) for d in docs])
            if total <= 0:
                raise serializers.ValidationError({"amount": "No price set for documents. Admin must set price before payment."})
            validated_data["amount"] = total

        # Default provider
        if not validated_data.get("provider"):
            validated_data["provider"] = "ACCOUNT"

        # Ensure reference exists
        if not validated_data.get("reference"):
            validated_data["reference"] = f"PAY-{uuid4().hex[:12].upper()}"

        # Inject account number into meta
        meta = validated_data.get("meta", {}) or {}
        if account_number:
            meta.update({"account_number": account_number})
        validated_data["meta"] = meta

        return super().create(validated_data)

class OfficeSerializer(serializers.ModelSerializer):
    class Meta: model = Office; fields = "__all__"

class TimeSlotSerializer(serializers.ModelSerializer):
    office_detail = OfficeSerializer(source='office', read_only=True)
    office = serializers.PrimaryKeyRelatedField(queryset=Office.objects.all(), write_only=True)
    
    class Meta: 
        model = TimeSlot
        fields = ["id", "office", "office_detail", "date", "start", "end", "capacity", "remaining"]
        read_only_fields = ["remaining"]
    
    def validate(self, data):
        # Ensure start time is before end time
        if data['start'] >= data['end']:
            raise serializers.ValidationError("Start time must be before end time.")
        
        # Ensure capacity is positive
        if data['capacity'] <= 0:
            raise serializers.ValidationError("Capacity must be greater than 0.")
        
        # Check for overlapping timeslots for the same office and date
        office = data['office']
        date = data['date']
        start_time = data['start']
        end_time = data['end']
        
        # Check for overlapping timeslots
        overlapping = TimeSlot.objects.filter(
            office=office,
            date=date,
            start__lt=end_time,
            end__gt=start_time
        )
        
        # If updating, exclude current instance
        if self.instance:
            overlapping = overlapping.exclude(id=self.instance.id)
        
        if overlapping.exists():
            raise serializers.ValidationError("This timeslot overlaps with an existing timeslot for the same office and date.")
        
        return data
    
    def create(self, validated_data):
        # Set remaining capacity equal to total capacity when creating
        validated_data['remaining'] = validated_data['capacity']
        return super().create(validated_data)

class DocumentRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentRequest
        fields = ["id","type","meta","status","collection_code","price"]
        extra_kwargs = {
            'booking': {'required': False},
            'meta': {'required': False},
            'status': {'required': False},
            'collection_code': {'required': False},
            'price': {'required': False}
        }

class BookingSerializer(serializers.ModelSerializer):
    def update(self, instance, validated_data):
        # Accept both frontend and backend status values
        status = validated_data.get('status', None)
        if status is not None:
            status_map = {
                'pending': 'PENDING',
                'approved': 'CONFIRMED',
                'declined': 'CANCELLED',
                'completed': 'COMPLETED',
                'cancelled': 'CANCELLED',
                'PENDING': 'PENDING',
                'CONFIRMED': 'CONFIRMED',
                'CANCELLED': 'CANCELLED',
                'COMPLETED': 'COMPLETED',
            }
            backend_status = status_map.get(str(status), status_map.get(str(status).lower(), None))
            if backend_status:
                instance.status = backend_status
                instance.save()
        return instance

    documents = DocumentRequestSerializer(many=True, write_only=True)
    office = serializers.PrimaryKeyRelatedField(queryset=Office.objects.all(), write_only=True)
    timeslot = serializers.PrimaryKeyRelatedField(queryset=TimeSlot.objects.all(), write_only=True)
    office_detail = OfficeSerializer(source='office', read_only=True)
    timeslot_detail = TimeSlotSerializer(source='timeslot', read_only=True)
    user_detail = serializers.SerializerMethodField()
    qr_code_url = serializers.SerializerMethodField()


    class Meta:
        model = Booking
        fields = ["id","user","office","timeslot","office_detail","timeslot_detail","user_detail","booking_code","status","created_at","documents","qr_code_url"]
        read_only_fields = ["user","booking_code","status","created_at","office_detail","timeslot_detail","user_detail"]

    def get_user_detail(self, obj):
        if obj.user:
            return {
                'id': obj.user.id,
                'username': obj.user.username,
                'first_name': obj.user.first_name,
                'last_name': obj.user.last_name,
                'email': obj.user.email,
            }
        return None

    def get_qr_code_url(self, obj):
        # Build absolute URL so frontend at a different origin can load the image
        if not obj.booking_code:
            return None
        relative_url = f"/media/qr_codes/{obj.booking_code}.png"
        request = self.context.get('request') if hasattr(self, 'context') else None
        return request.build_absolute_uri(relative_url) if request else relative_url

    def create(self, validated_data):
        docs = validated_data.pop("documents", [])
        office = validated_data.pop("office")
        timeslot = validated_data.pop("timeslot")
        booking = Booking.objects.create(office=office, timeslot=timeslot, **validated_data)
        for doc_data in docs:
            DocumentRequest.objects.create(booking=booking, **doc_data)
        return booking
