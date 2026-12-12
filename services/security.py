"""Security Service - Password protect and unlock PDFs"""
import pikepdf

def protect_pdf_file(input_path: str, output_path: str, password: str):
    """Add password protection to a PDF."""
    with pikepdf.open(input_path) as pdf:
        pdf.save(output_path, 
                 encryption=pikepdf.Encryption(
                     owner=password,
                     user=password,
                     R=6  # AES-256
                 ))

def unlock_pdf_file(input_path: str, output_path: str, password: str):
    """Remove password from a PDF."""
    try:
        with pikepdf.open(input_path, password=password) as pdf:
            pdf.save(output_path)
    except pikepdf.PasswordError:
        raise ValueError("Incorrect password")
