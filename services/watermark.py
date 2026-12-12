"""Watermark Service"""
import io
from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color

def create_watermark_page(text: str, opacity: float, page_width: float, page_height: float, 
                          position: str = "center", font_size: int = 48):
    """Create a single-page PDF with watermark text."""
    packet = io.BytesIO()
    c = canvas.Canvas(packet, pagesize=(page_width, page_height))
    
    c.setFillColor(Color(0.5, 0.5, 0.5, alpha=opacity))
    c.setFont("Helvetica-Bold", font_size)
    
    text_width = c.stringWidth(text, "Helvetica-Bold", font_size)
    
    if position == "center":
        c.saveState()
        c.translate(page_width / 2, page_height / 2)
        c.rotate(45)
        c.drawString(-text_width / 2, 0, text)
        c.restoreState()
    elif position == "top-left":
        c.drawString(30, page_height - 30 - font_size, text)
    elif position == "top-right":
        c.drawString(page_width - text_width - 30, page_height - 30 - font_size, text)
    elif position == "bottom-left":
        c.drawString(30, 30, text)
    elif position == "bottom-right":
        c.drawString(page_width - text_width - 30, 30, text)
    elif position == "diagonal":
        c.saveState()
        c.translate(page_width / 2, page_height / 2)
        c.rotate(45)
        # Repeat watermark
        for y_offset in range(-500, 600, 200):
            for x_offset in range(-500, 600, 300):
                c.drawString(x_offset, y_offset, text)
        c.restoreState()
    
    c.save()
    packet.seek(0)
    return packet

def add_watermark_to_pdf(input_path: str, output_path: str, text: str, 
                         opacity: float = 0.3, position: str = "center", font_size: int = 48):
    """Add text watermark to all pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    
    for page in reader.pages:
        mb = page.mediabox
        pw = float(mb.width)
        ph = float(mb.height)
        
        wm_stream = create_watermark_page(text, opacity, pw, ph, position, font_size)
        wm_reader = PdfReader(wm_stream)
        wm_page = wm_reader.pages[0]
        
        page.merge_page(wm_page)
        writer.add_page(page)
    
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
