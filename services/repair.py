"""Repair PDF Service"""
import pikepdf

def repair_pdf_file(input_path: str, output_path: str):
    """Attempt to repair a corrupted PDF file."""
    try:
        with pikepdf.open(input_path, suppress_warnings=True) as pdf:
            pdf.save(output_path, 
                     fix_metadata_version=True,
                     object_stream_mode=pikepdf.ObjectStreamMode.generate,
                     recompress_flate=True)
    except Exception as e:
        # Try more aggressive repair
        try:
            with pikepdf.open(input_path, suppress_warnings=True, 
                             attempt_recovery=True) as pdf:
                pdf.save(output_path)
        except Exception as e2:
            raise RuntimeError(f"Could not repair PDF: {e2}")
