"""Page Numbers Service"""
import io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color

def add_page_numbers_to_pdf(input_path: str, output_path: str, 
                             position: str = "bottom-center",
                             start_number: int = 1, font_size: int = 12):
    """Add page numbers to all pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    total = len(reader.pages)
    
    for i, page in enumerate(reader.pages):
        mb = page.mediabox
        pw = float(mb.width)
        ph = float(mb.height)
        
        # Create overlay with page number
        packet = io.BytesIO()
        c = canvas.Canvas(packet, pagesize=(pw, ph))
        c.setFont("Helvetica", font_size)
        c.setFillColor(Color(0.3, 0.3, 0.3))
        
        page_num = start_number + i
        text = str(page_num)
        text_width = c.stringWidth(text, "Helvetica", font_size)
        
        margin = 36  # 0.5 inch
        positions = {
            "bottom-center": (pw / 2 - text_width / 2, margin),
            "bottom-left": (margin, margin),
            "bottom-right": (pw - margin - text_width, margin),
            "top-center": (pw / 2 - text_width / 2, ph - margin),
            "top-left": (margin, ph - margin),
            "top-right": (pw - margin - text_width, ph - margin),
        }
        
        x, y = positions.get(position, positions["bottom-center"])
        c.drawString(x, y, text)
        c.save()
        
        packet.seek(0)
        overlay = PdfReader(packet)
        page.merge_page(overlay.pages[0])
        writer.add_page(page)
    
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
