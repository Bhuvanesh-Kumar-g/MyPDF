"""Merge PDF Service"""
from pypdf import PdfWriter

def merge_pdf_files(input_paths: list, output_path: str):
    """Merge multiple PDF files into one."""
    writer = PdfWriter()
    for path in input_paths:
        writer.append(path)
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
