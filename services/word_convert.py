"""Word Conversion Service - Word ↔ PDF"""

def word_to_pdf(docx_path: str, output_path: str):
    """Convert a Word document (.docx) to PDF."""
    import platform
    import os

    if platform.system() == "Windows":
        try:
            # Use native MS Word COM bridge for 100% exact styling retention
            from docx2pdf import convert
            # Fix absolute paths being required by COM sometimes
            convert(os.path.abspath(docx_path), os.path.abspath(output_path))
            return
        except Exception as e:
            print(f"docx2pdf failed: {e}. Falling back to basic reportlab text extraction.")

    # FALLBACK logic (strips formatting but works without MS Word)
    try:
        from docx import Document
    except ImportError:
        raise RuntimeError("python-docx not installed. Run: pip install python-docx")

    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import A4

    doc = Document(docx_path)
    c = canvas.Canvas(output_path, pagesize=A4)
    width, height = A4
    margin = 72
    y = height - margin

    for para in doc.paragraphs:
        text = para.text.strip()
        if not text:
            y -= 12
            if y < margin:
                c.showPage()
                y = height - margin
            continue

        c.setFont("Helvetica", 11)
        max_width = width - 2 * margin
        words = text.split()
        current_line = ""

        for word in words:
            test = current_line + " " + word if current_line else word
            if c.stringWidth(test, "Helvetica", 11) < max_width:
                current_line = test
            else:
                c.drawString(margin, y, current_line)
                y -= 15
                current_line = word
                if y < margin:
                    c.showPage()
                    c.setFont("Helvetica", 11)
                    y = height - margin

        if current_line:
            c.drawString(margin, y, current_line)
            y -= 15

        if y < margin:
            c.showPage()
            c.setFont("Helvetica", 11)
            y = height - margin

    c.save()

def pdf_to_word(pdf_path: str, output_path: str):
    """Convert PDF to Word document (.docx)."""
    try:
        from pdf2docx import Converter
        cv = Converter(pdf_path)
        cv.convert(output_path, start=0, end=None)
        cv.close()
    except ImportError:
        # Fallback: extract text and write to docx
        import pdfplumber
        from docx import Document
        doc = Document()
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages:
                text = page.extract_text() or ''
                if text:
                    for para_text in text.split('\n'):
                        if para_text.strip():
                            doc.add_paragraph(para_text)
                    doc.add_page_break()
        doc.save(output_path)
