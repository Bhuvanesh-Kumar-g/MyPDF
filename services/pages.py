"""Pages Service - Delete, Extract, Reorder, Rotate"""
from pypdf import PdfReader, PdfWriter

def get_pdf_info(input_path: str) -> dict:
    """Get basic PDF info."""
    reader = PdfReader(input_path)
    pages = []
    for i, page in enumerate(reader.pages):
        mb = page.mediabox
        pages.append({
            "number": i + 1,
            "width": float(mb.width),
            "height": float(mb.height),
            "rotation": int(page.get("/Rotate", 0))
        })
    meta = reader.metadata
    return {
        "page_count": len(reader.pages),
        "pages": pages,
        "metadata": {
            "title": str(meta.title or "") if meta else "",
            "author": str(meta.author or "") if meta else "",
            "subject": str(meta.subject or "") if meta else "",
            "creator": str(meta.creator or "") if meta else "",
        }
    }

def delete_pdf_pages(input_path: str, output_path: str, pages_to_delete: list):
    """Remove specified pages (1-indexed)."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    delete_set = set(pages_to_delete)
    for i, page in enumerate(reader.pages):
        if (i + 1) not in delete_set:
            writer.add_page(page)
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()

def extract_pdf_pages(input_path: str, output_path: str, pages_to_extract: list):
    """Extract specified pages (1-indexed) into a new PDF."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    for page_num in pages_to_extract:
        if 1 <= page_num <= len(reader.pages):
            writer.add_page(reader.pages[page_num - 1])
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()

def reorder_pdf_pages(input_path: str, output_path: str, new_order: list):
    """Reorder pages. new_order is list of 1-indexed page numbers."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    for page_num in new_order:
        if 1 <= page_num <= len(reader.pages):
            writer.add_page(reader.pages[page_num - 1])
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()

def rotate_pdf_pages(input_path: str, output_path: str, angle: int, pages: list = None):
    """Rotate pages by angle. pages=None means all pages."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    for i, page in enumerate(reader.pages):
        if pages is None or (i + 1) in pages:
            page.rotate(angle)
        writer.add_page(page)
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
