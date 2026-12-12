"""OCR Service - Using user's Tesseract installation"""
import os

# Ensure Tesseract is on PATH
TESSERACT_PATH = r"C:\Program Files\Tesseract-OCR"
os.environ['PATH'] = TESSERACT_PATH + os.pathsep + os.environ.get('PATH', '')

def ocr_pdf_file(input_path: str, output_path: str, language: str = "eng"):
    """Process a PDF with OCR to make it searchable."""
    import ocrmypdf
    
    ocrmypdf.ocr(
        input_path,
        output_path,
        language=language,
        deskew=True,
        rotate_pages=True,
        optimize=3,
        force_ocr=True,
        progress_bar=False
    )

def get_available_languages():
    """Get list of available OCR languages."""
    common = {
        "eng": "English",
        "fra": "French", 
        "deu": "German",
        "spa": "Spanish",
        "ita": "Italian",
        "por": "Portuguese",
        "hin": "Hindi",
        "jpn": "Japanese",
        "kor": "Korean",
        "chi_sim": "Chinese (Simplified)",
        "chi_tra": "Chinese (Traditional)",
        "ara": "Arabic",
        "rus": "Russian",
    }
    return common
