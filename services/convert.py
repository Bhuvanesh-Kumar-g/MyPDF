"""Conversion Service - Images↔PDF, PDF→Text"""
from PIL import Image
from pathlib import Path
import fitz  # PyMuPDF - we'll use pdfplumber as fallback

def images_to_pdf_file(image_paths: list, output_path: str):
    """Convert multiple images to a single PDF."""
    if not image_paths:
        raise ValueError("No images provided")
    
    images = []
    first_image = None
    
    for path in image_paths:
        img = Image.open(path)
        if img.mode == 'RGBA':
            # Convert RGBA to RGB with white background
            bg = Image.new('RGB', img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[3])
            img = bg
        elif img.mode != 'RGB':
            img = img.convert('RGB')
        
        if first_image is None:
            first_image = img
        else:
            images.append(img)
    
    if first_image:
        first_image.save(output_path, "PDF", save_all=True, append_images=images, resolution=150)

def pdf_to_images_file(input_path: str, output_dir: str, fmt: str = "png", dpi: int = 200):
    """Convert PDF pages to images using pypdfium2 directly for better quality."""
    try:
        import pypdfium2 as pdfium
        from PIL import Image
        
        pdf = pdfium.PdfDocument(input_path)
        for i in range(len(pdf)):
            page = pdf[i]
            scale = dpi / 72.0
            bitmap = page.render(scale=scale)
            img = bitmap.to_pil()
            
            out_path = Path(output_dir) / f"page_{i+1}.{fmt}"
            pil_fmt = "JPEG" if fmt.lower() == "jpg" else fmt.upper()
            
            # Convert RGBA to RGB for JPEG compatibility
            if pil_fmt == "JPEG" and img.mode in ("RGBA", "P"):
                bg = Image.new("RGB", img.size, (255, 255, 255))
                if img.mode == "RGBA":
                    bg.paste(img, mask=img.split()[3])
                else:
                    bg.paste(img)
                img = bg
                
            img.save(str(out_path), format=pil_fmt)
    except Exception as e:
        raise RuntimeError(f"Failed to convert PDF to images: {e}")

def pdf_to_text_file(input_path: str) -> str:
    """Extract text from PDF."""
    try:
        import pdfplumber
        text_parts = []
        with pdfplumber.open(input_path) as pdf:
            for i, page in enumerate(pdf.pages):
                page_text = page.extract_text() or ""
                text_parts.append(f"--- Page {i+1} ---\n{page_text}")
        return "\n\n".join(text_parts)
    except Exception:
        # Fallback to pypdf
        from pypdf import PdfReader
        reader = PdfReader(input_path)
        text_parts = []
        for i, page in enumerate(reader.pages):
            text_parts.append(f"--- Page {i+1} ---\n{page.extract_text() or ''}")
        return "\n\n".join(text_parts)
