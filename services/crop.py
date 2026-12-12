"""Crop PDF Service"""
import pikepdf
from decimal import Decimal

def crop_pdf_pages(input_path: str, output_path: str,
                   top: float = 0, bottom: float = 0,
                   left: float = 0, right: float = 0):
    """Crop all pages by specified margins (in points, 72 points = 1 inch)."""
    with pikepdf.open(input_path) as pdf:
        for page in pdf.pages:
            mb = page.mediabox
            # Current dimensions
            x0 = float(mb[0])
            y0 = float(mb[1])
            x1 = float(mb[2])
            y1 = float(mb[3])
            
            # Apply crop
            new_x0 = x0 + left
            new_y0 = y0 + bottom
            new_x1 = x1 - right
            new_y1 = y1 - top
            
            # Ensure valid bounds
            if new_x0 < new_x1 and new_y0 < new_y1:
                page.mediabox = pikepdf.Array([
                    Decimal(str(new_x0)),
                    Decimal(str(new_y0)),
                    Decimal(str(new_x1)),
                    Decimal(str(new_y1))
                ])
                page.cropbox = page.mediabox
        
        pdf.save(output_path)
