import os
def send_sms_console(to, body):
    print(f"[SMS -> {to}] {body}")

def get_sms_sender():
    prov = os.getenv("SMS_PROVIDER","console")
    if prov == "console": return send_sms_console
    # elif prov == "twilio": return send_sms_twilio
    # elif prov == "custom": return send_sms_custom
    return send_sms_console
