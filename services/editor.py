"""PDF Editor Service - Add text, images, shapes overlays to PDF"""
import io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color, HexColor
from reportlab.lib.utils import ImageReader

def add_elements_to_pdf(input_path: str, output_path: str, elements: list, page_num: int = 1):
    """Add multi-element overlay (text and erasers) to multiple PDF pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        current_page_num = i + 1
        page_elements = [el for el in elements if el.get('page') == current_page_num or (not el.get('page') and current_page_num == page_num)]
        
        if page_elements:
            mb = page.mediabox
            pw, ph = float(mb.width), float(mb.height)
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))
            
            for el in page_elements:
                t = el.get('type')
                if t == 'eraser':
                    x, y = float(el.get('x')), float(el.get('y'))
                    w, h = float(el.get('width')), float(el.get('height'))
                    c.setFillColor(Color(1, 1, 1)) # White
                    c.setStrokeColor(Color(1, 1, 1))
                    c.rect(x, y, w, h, fill=1, stroke=0)
                elif t == 'text':
                    x, y = float(el.get('x')), float(el.get('y'))
                    w, h = float(el.get('width', 0)), float(el.get('height', 0))
                    text = el.get('text', '')
                    font_size = int(el.get('fontSize', 14))
                    color = el.get('color', '#000000')
                    
                    try:
                        if color.startswith('rgb'):
                            import re
                            rgb = [int(v) for v in re.findall(r'\d+', color)]
                            c.setFillColor(Color(rgb[0]/255.0, rgb[1]/255.0, rgb[2]/255.0))
                        else:
                            c.setFillColor(HexColor(color))
                    except Exception:
                        c.setFillColor(Color(0, 0, 0))
                    
                    c.setFont("Helvetica", font_size)
                    cy = y - font_size
                    lines = text.split('\n')
                    for line in lines:
                        c.drawString(x, cy, line)
                        cy -= font_size * 1.3
            c.save()
            packet.seek(0)
            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)

def add_image_to_pdf(input_path: str, output_path: str, elements: list,
                     page_num: int = 1):
    """Add multiple image overlays to multiple PDF pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        current_page_num = i + 1
        page_elements = [el for el in elements if int(el.get('page')) == current_page_num or (not el.get('page') and current_page_num == page_num)]
        
        if page_elements:
            mb = page.mediabox
            pw, ph = float(mb.width), float(mb.height)
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))
            
            for el in page_elements:
                try:
                    # In this multi-mode, el['data'] is expected to be a path to a temp image file
                    # Or the caller must handle base64 conversion before passing here
                    img_path = el.get('data') 
                    x, y = float(el.get('x')), float(el.get('y'))
                    w, h = float(el.get('width')), float(el.get('height'))
                    
                    img = ImageReader(img_path)
                    c.drawImage(img, x, y, width=w, height=h, mask='auto')
                except Exception as e:
                    print(f"Error adding image to page {current_page_num}: {e}")
            
            c.save()
            packet.seek(0)
            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)

def add_shapes_to_pdf(input_path: str, output_path: str, shapes_json: list,
                      page_num: int = 1):
    """Add shape overlays to multiple PDF pages from JSON shape definitions."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        current_page_num = i + 1
        page_shapes = [s for s in shapes_json if int(s.get('page')) == current_page_num or (not s.get('page') and current_page_num == page_num)]
        
        if page_shapes:
            mb = page.mediabox
            pw, ph = float(mb.width), float(mb.height)
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))
            
            for s in page_shapes:
                type = s.get('type')
                x, y = float(s.get('x')), float(s.get('y'))
                w, h = float(s.get('width', 0)), float(s.get('height', 0))
                stroke = s.get('strokeColor', '#e74c3c')
                fill = s.get('fillColor', '')
                lw = float(s.get('lineWidth', 2))
                
                try:
                    c.setStrokeColor(HexColor(stroke))
                    c.setLineWidth(lw)
                    if fill:
                        c.setFillColor(HexColor(fill))
                    
                    if type == 'rect':
                        c.rect(x, y, w, h, fill=1 if fill else 0, stroke=1)
                    elif type == 'circle':
                        c.ellipse(x, y, x + w, y + h, fill=1 if fill else 0, stroke=1)
                    elif type == 'line' or type == 'arrow':
                        x2, y2 = float(s.get('x2', x+w)), float(s.get('y2', y+h))
                        c.line(x, y, x2, y2)
                        if type == 'arrow':
                            import math
                            angle = math.atan2(y2 - y, x2 - x)
                            asize = 10
                            c.line(x2, y2, x2 - asize * math.cos(angle - math.pi/6), y2 - asize * math.sin(angle - math.pi/6))
                            c.line(x2, y2, x2 - asize * math.cos(angle + math.pi/6), y2 - asize * math.sin(angle + math.pi/6))
                except Exception as e:
                    print(f"Error drawing shape on page {current_page_num}: {e}")
            
            c.save()
            packet.seek(0)
            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
