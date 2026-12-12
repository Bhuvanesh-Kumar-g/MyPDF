"""Metadata Service"""
from pypdf import PdfReader, PdfWriter

def read_pdf_metadata(input_path: str) -> dict:
    """Read PDF metadata."""
    reader = PdfReader(input_path)
    meta = reader.metadata
    if meta:
        return {
            "title": str(meta.title or ""),
            "author": str(meta.author or ""),
            "subject": str(meta.subject or ""),
            "keywords": str(getattr(meta, 'keywords', '') or ""),
            "creator": str(meta.creator or ""),
            "producer": str(meta.producer or ""),
            "page_count": len(reader.pages)
        }
    return {
        "title": "", "author": "", "subject": "",
        "keywords": "", "creator": "", "producer": "",
        "page_count": len(reader.pages)
    }

def edit_pdf_metadata(input_path: str, output_path: str,
                      title: str = "", author: str = "",
                      subject: str = "", keywords: str = ""):
    """Edit PDF metadata."""
    reader = PdfReader(input_path)
    writer = PdfWriter()
    
    for page in reader.pages:
        writer.add_page(page)
    
    # Copy existing metadata and update
    metadata = {}
    if reader.metadata:
        if reader.metadata.title:
            metadata["/Title"] = reader.metadata.title
        if reader.metadata.author:
            metadata["/Author"] = reader.metadata.author
        if reader.metadata.subject:
            metadata["/Subject"] = reader.metadata.subject
    
    # Override with new values
    if title:
        metadata["/Title"] = title
    if author:
        metadata["/Author"] = author
    if subject:
        metadata["/Subject"] = subject
    if keywords:
        metadata["/Keywords"] = keywords
    
    writer.add_metadata(metadata)
    
    with open(output_path, "wb") as f:
        writer.write(f)
    writer.close()
