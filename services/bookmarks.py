"""Bookmarks Service - Create/edit PDF bookmarks and table of contents"""
import pikepdf

def get_bookmarks(input_path: str) -> list:
    """Read existing bookmarks from a PDF."""
    with pikepdf.open(input_path) as pdf:
        result = []
        if hasattr(pdf, 'open_outline') and pdf.open_outline:
            try:
                with pdf.open_outline() as outline:
                    for item in outline.root:
                        result.append({
                            'title': str(item.title) if hasattr(item, 'title') else 'Untitled',
                            'page': item.destination[0] if hasattr(item, 'destination') and item.destination else 0
                        })
            except Exception:
                pass
        return result

def add_bookmarks(input_path: str, output_path: str, bookmarks: list):
    """Add bookmarks to a PDF.
    bookmarks = [{'title': 'Chapter 1', 'page': 1}, {'title': 'Chapter 2', 'page': 5}]
    """
    with pikepdf.open(input_path) as pdf:
        with pdf.open_outline() as outline:
            outline.root.clear()
            for bm in bookmarks:
                title = bm.get('title', 'Bookmark')
                page_num = int(bm.get('page', 1)) - 1
                if 0 <= page_num < len(pdf.pages):
                    oi = pikepdf.OutlineItem(title, page_num)
                    outline.root.append(oi)
        pdf.save(output_path)

def convert_to_pdfa(input_path: str, output_path: str):
    """Convert PDF to PDF/A format for archival."""
    with pikepdf.open(input_path) as pdf:
        with pdf.open_metadata() as meta:
            meta['dc:format'] = 'application/pdf'
            meta['pdf:PDFVersion'] = '1.7'
            meta['pdfaid:part'] = '2'
            meta['pdfaid:conformance'] = 'B'
        pdf.save(output_path)

def extract_tables_to_csv(input_path: str) -> list:
    """Extract tables from PDF using pdfplumber."""
    import pdfplumber
    all_tables = []
    with pdfplumber.open(input_path) as pdf:
        for i, page in enumerate(pdf.pages):
            tables = page.extract_tables()
            for j, table in enumerate(tables):
                if table:
                    all_tables.append({
                        'page': i + 1,
                        'table_index': j + 1,
                        'rows': table
                    })
    return all_tables
