# QR code generation utility
import qrcode

def generate_qr_code(data, file_path=None):
    """
    Generate a QR code image from the given data.
    If file_path is provided, save the image to that path.
    Returns the PIL Image object.
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    if file_path:
        img.save(file_path)
    return img
import secrets

def generate_numeric_code(length=10) -> str:
    # cryptographically secure 10-digit code (no leading zeros problem handled by zfill)
    return str(secrets.randbelow(10**length)).zfill(length)
