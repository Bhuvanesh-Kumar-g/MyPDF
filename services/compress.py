"""Compress PDF Service"""
import os
from pypdf import PdfReader, PdfWriter
from PIL import Image
import io

def compress_pdf_file(input_path: str, output_path: str, level: str = "medium"):
    """Compress PDF massively by resizing and compressing images via pikepdf."""
    import pikepdf
    from PIL import Image
    import io
    import os
    import shutil
    
    quality_map = {
        "low": {"quality": 85, "scale": 1.0},
        "medium": {"quality": 50, "scale": 0.75},
        "high": {"quality": 20, "scale": 0.50}
    }
    settings = quality_map.get(level, quality_map["medium"])
    
    try:
        pdf = pikepdf.Pdf.open(input_path)
        for page in pdf.pages:
            # page.images is a dictionary mapping from Image Name -> raw image stream
            for image_key, raw_image in list(page.images.items()):
                try:
                    pdf_image = pikepdf.PdfImage(raw_image)
                    pil_image = pdf_image.as_pil_image()
                    
                    # Scale down the image for aggressive compression on 'high' and 'medium'
                    if settings["scale"] < 1.0:
                        new_width = max(10, int(pil_image.width * settings["scale"]))
                        new_height = max(10, int(pil_image.height * settings["scale"]))
                        pil_image = pil_image.resize((new_width, new_height), Image.Resampling.LANCZOS)
                    
                    # Convert to RGB to ensure we can save as JPEG
                    if pil_image.mode in ('RGBA', 'P', 'LA'):
                        bg = Image.new('RGB', pil_image.size, (255, 255, 255))
                        if 'A' in pil_image.mode:
                            bg.paste(pil_image, mask=pil_image.split()[-1])
                        else:
                            bg.paste(pil_image)
                        pil_image = bg
                    elif pil_image.mode != 'RGB':
                        pil_image = pil_image.convert('RGB')
                    
                    buf = io.BytesIO()
                    pil_image.save(buf, format="JPEG", optimize=True, quality=settings["quality"])
                    
                    # Create the new stream and map it back into the page XObjects
                    new_stream = pdf.make_stream(buf.getvalue())
                    new_stream.Filter = pikepdf.Name("/DCTDecode")
                    new_stream.ColorSpace = pikepdf.Name("/DeviceRGB")
                    new_stream.Width = pil_image.width
                    new_stream.Height = pil_image.height
                    new_stream.BitsPerComponent = 8
                    
                    page.images[image_key] = new_stream
                except Exception:
                    continue

        pdf.save(output_path, recompress_flate=True, object_stream_mode=pikepdf.ObjectStreamMode.generate)
    except Exception as e:
        # Fallback if anything fundamentally breaks
        shutil.copy2(input_path, output_path)

