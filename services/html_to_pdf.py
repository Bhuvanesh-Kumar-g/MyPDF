"""HTML to PDF Service"""
import io

def html_to_pdf_file(html_content: str, output_path: str):
    """Convert HTML string to PDF using reportlab / xhtml2pdf."""
    try:
        from xhtml2pdf import pisa
        with open(output_path, "wb") as f:
            pisa_status = pisa.CreatePDF(html_content, dest=f)
            if pisa_status.err:
                raise RuntimeError("xhtml2pdf conversion failed")
    except ImportError:
        # Fallback: save HTML content as simple PDF using reportlab
        from reportlab.pdfgen import canvas
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.units import inch
        import re

        c = canvas.Canvas(output_path, pagesize=A4)
        width, height = A4

        # Strip HTML tags for simple text rendering
        text = re.sub(r'<[^>]+>', '', html_content)
        text = text.replace('&nbsp;', ' ').replace('&amp;', '&')
        text = text.replace('&lt;', '<').replace('&gt;', '>')

        lines = text.split('\n')
        y = height - 72  # 1 inch margin
        c.setFont("Helvetica", 11)

        for line in lines:
            line = line.strip()
            if not line:
                y -= 14
                continue
            # Word wrap
            words = line.split()
            current_line = ""
            for word in words:
                test_line = current_line + " " + word if current_line else word
                if c.stringWidth(test_line, "Helvetica", 11) < width - 144:
                    current_line = test_line
                else:
                    c.drawString(72, y, current_line)
                    y -= 14
                    current_line = word
                    if y < 72:
                        c.showPage()
                        c.setFont("Helvetica", 11)
                        y = height - 72
            if current_line:
                c.drawString(72, y, current_line)
                y -= 14
            if y < 72:
                c.showPage()
                c.setFont("Helvetica", 11)
                y = height - 72

        c.save()
