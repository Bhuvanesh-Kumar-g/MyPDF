"""E-Sign Service - Add signature image to PDF"""
import io
from PIL import Image
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

def add_signature_to_pdf(input_path: str, output_path: str, signature_image_path: str,
                         page_num: int = 1, x: float = 100, y: float = 100,
                         width: float = 200, height: float = 80):
    """Add a signature image to a specific page of the PDF."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    target_page_idx = page_num - 1
    for i, page in enumerate(reader.pages):
        if i == target_page_idx:
            mb = page.mediabox
            pw = float(mb.width)
            ph = float(mb.height)

            # Create overlay with signature
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))
            try:
                img = ImageReader(signature_image_path)
                c.drawImage(img, x, y, width=width, height=height, mask='auto')
            except Exception:
                # If image fails, just skip
                pass
            c.save()
            packet.seek(0)

            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])

        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()

def add_text_signature_to_pdf(input_path: str, output_path: str, text: str,
                               page_num: int = 1, x: float = 100, y: float = 100,
                               font_size: int = 24):
    """Add a text-based signature to a specific page."""
    from reportlab.lib.colors import Color
    reader = PdfReader(input_path)
    writer = PdfWriter()

    target_page_idx = page_num - 1
    for i, page in enumerate(reader.pages):
        if i == target_page_idx:
            mb = page.mediabox
            pw = float(mb.width)
            ph = float(mb.height)

            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))
            c.setFont("Helvetica-Oblique", font_size)
            c.setFillColor(Color(0.1, 0.1, 0.4))
            c.drawString(x, y, text)
            c.save()
            packet.seek(0)

            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])

        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
