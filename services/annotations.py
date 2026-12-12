"""Annotations Service - Highlights, sticky notes, drawing markup"""
import io
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas
from reportlab.lib.colors import Color, HexColor

def add_highlight(input_path: str, output_path: str, highlights: list, page_num: int = 1):
    """Add highlight rectangles to multiple PDF pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        current_page_num = i + 1
        page_highlights = [h for h in highlights if int(h.get('page', 0)) == current_page_num or (not h.get('page') and current_page_num == page_num)]
        
        if page_highlights:
            mb = page.mediabox
            pw, ph = float(mb.width), float(mb.height)
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))

            for h in page_highlights:
                color = h.get('color', '#FFFF00')
                opacity = float(h.get('opacity', 0.35))
                try:
                    # Handle rgb(...) format from frontend
                    if color.startswith('rgb'):
                        import re
                        rgb = [int(v) for v in re.findall(r'\d+', color)]
                        c.setFillColor(Color(rgb[0]/255.0, rgb[1]/255.0, rgb[2]/255.0, alpha=opacity))
                    else:
                        col = HexColor(color)
                        c.setFillColor(Color(col.red, col.green, col.blue, alpha=opacity))
                except:
                    c.setFillColor(Color(1, 1, 0, alpha=0.35))
                c.rect(float(h['x']), float(h['y']),
                       float(h.get('width', 100)), float(h.get('height', 14)),
                       fill=1, stroke=0)
            c.save()
            packet.seek(0)
            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)

def add_sticky_note(input_path: str, output_path: str, notes: list, page_num: int = 1):
    """Add sticky note annotations to multiple PDF pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages):
        current_page_num = i + 1
        page_notes = [n for n in notes if int(n.get('page', 0)) == current_page_num or (not n.get('page') and current_page_num == page_num)]
        
        if page_notes:
            mb = page.mediabox
            pw, ph = float(mb.width), float(mb.height)
            packet = io.BytesIO()
            c = canvas.Canvas(packet, pagesize=(pw, ph))

            for note in page_notes:
                try:
                    nx, ny = float(note['x']), float(note['y'])
                    text = note.get('text', '')
                    color = note.get('color', '#FFF3CD')

                    # Draw note background
                    try:
                        if color.startswith('rgb'):
                            import re
                            rgb = [int(v) for v in re.findall(r'\d+', color)]
                            c.setFillColor(Color(rgb[0]/255.0, rgb[1]/255.0, rgb[2]/255.0, alpha=0.9))
                        else:
                            bg = HexColor(color)
                            c.setFillColor(Color(bg.red, bg.green, bg.blue, alpha=0.9))
                    except:
                        c.setFillColor(Color(1, 0.95, 0.8, alpha=0.9))

                    # Calculate note size
                    lines = text.split('\n')
                    note_h = float(max(40.0, float(len(lines) * 12 + 20)))
                    max_len = 1.0
                    if lines:
                        max_len = float(max(len(l) for l in lines))
                    note_w = float(max(120.0, max_len * 5.5 + 20.0))

                    c.roundRect(nx, ny - note_h, note_w, note_h, 4.0, fill=1, stroke=1)

                    # Draw text
                    c.setFillColor(Color(0.2, 0.2, 0.2))
                    c.setFont("Helvetica", 8)
                    ty = ny - 14
                    for line in lines:
                        c.drawString(nx + 8, ty, line[:30])
                        ty -= 12

                    # Draw pin icon
                    c.setFillColor(Color(0.9, 0.3, 0.3))
                    c.circle(nx + 6, ny - 6, 4, fill=1, stroke=0)
                except Exception as e:
                    print(f"Error adding sticky note on page {current_page_num}: {e}")

            c.save()
            packet.seek(0)
            overlay = PdfReader(packet)
            page.merge_page(overlay.pages[0])
        writer.add_page(page)

    with open(output_path, "wb") as f:
        writer.write(f)
