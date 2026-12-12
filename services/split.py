"""Split PDF Service"""
from pypdf import PdfReader, PdfWriter
from pathlib import Path

def split_pdf_file(input_path: str, output_dir: str, mode: str = "all", ranges: str = ""):
    """Split a PDF file.
    
    mode: 'all' = every page as separate PDF, 'ranges' = custom ranges
    ranges: comma-separated like '1-3,5,7-9'
    """
    reader = PdfReader(input_path)
    total = len(reader.pages)
    
    if mode == "all":
        for i in range(total):
            writer = PdfWriter()
            writer.add_page(reader.pages[i])
            out = Path(output_dir) / f"page_{i+1}.pdf"
            with open(out, "wb") as f:
                writer.write(f)
            writer.close()
    elif mode == "ranges":
        parsed = parse_ranges(ranges, total)
        for idx, page_set in enumerate(parsed, 1):
            writer = PdfWriter()
            for page_num in page_set:
                writer.add_page(reader.pages[page_num - 1])
            out = Path(output_dir) / f"split_{idx}.pdf"
            with open(out, "wb") as f:
                writer.write(f)
            writer.close()

def parse_ranges(ranges_str: str, total: int) -> list:
    """Parse range string like '1-3,5,7-9' into list of page sets."""
    result = []
    parts = [p.strip() for p in ranges_str.split(",") if p.strip()]
    for part in parts:
        if "-" in part:
            start, end = part.split("-", 1)
            start = max(1, int(start.strip()))
            end = min(total, int(end.strip()))
            result.append(list(range(start, end + 1)))
        else:
            page = int(part)
            if 1 <= page <= total:
                result.append([page])
    return result
