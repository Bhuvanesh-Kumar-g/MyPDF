"""Redaction Service - Search and redact text patterns.
Uses a flatten-to-image approach to guarantee text is truly unselectable/uncopiable.
After redaction, copy/extract permissions are disabled via encryption.
"""
import io
import re
import pdfplumber
from PIL import Image, ImageDraw
from pathlib import Path


def redact_text_in_pdf(input_path: str, output_path: str, search_terms: list,
                       use_regex: bool = False, restrictions: dict = None):
    """Truly redact text from a PDF by:
    1. Rendering each page as a high-res image via pypdfium2
    2. Finding text locations with pdfplumber (word-level AND character-level)
    3. Drawing solid black rectangles over matched text on the image
    4. Reassembling the images into a new PDF
    5. Locking the PDF so text extraction/copying is disabled
    """
    import pypdfium2 as pdfium
    import pikepdf

    # Step 1: Find all text matches per page using pdfplumber
    matches_by_page = {}
    with pdfplumber.open(input_path) as plumber:
        for i, page in enumerate(plumber.pages):
            page_width = float(page.width)
            page_height = float(page.height)
            rects = []

            # --- Strategy A: Word-level matching (for simple terms) ---
            words = page.extract_words() or []
            for word_info in words:
                word_text = word_info.get('text', '')
                for term in search_terms:
                    matched = False
                    if use_regex:
                        try:
                            matched = bool(re.search(term, word_text, re.IGNORECASE))
                        except re.error:
                            matched = term.lower() in word_text.lower()
                    else:
                        matched = term.lower() in word_text.lower()

                    if matched:
                        x0 = float(word_info['x0'])
                        y0 = float(word_info['top'])
                        x1 = float(word_info['x1'])
                        y1 = float(word_info['bottom'])
                        rects.append((x0, y0, x1, y1))
                        break

            # --- Strategy B: Full-text matching with char positions ---
            # This catches multi-word patterns like phone numbers "+91 1234567890"
            if use_regex:
                chars = page.chars or []
                full_text = page.extract_text() or ''
                if full_text and chars:
                    for term in search_terms:
                        try:
                            for m in re.finditer(term, full_text, re.IGNORECASE):
                                matched_str = m.group()
                                # Find character positions for this match
                                # Build a mapping from text position to char objects
                                _add_char_rects_for_match(
                                    chars, full_text, m.start(), m.end(), rects
                                )
                        except re.error:
                            pass

            matches_by_page[i] = {
                'rects': rects,
                'width': page_width,
                'height': page_height
            }

    # Step 2: Render pages as images and draw redaction boxes
    pdf_doc = pdfium.PdfDocument(input_path)
    render_dpi = 200
    scale = render_dpi / 72.0
    page_images = []

    for i in range(len(pdf_doc)):
        page = pdf_doc[i]
        bitmap = page.render(scale=scale)
        img = bitmap.to_pil()

        # Convert to RGB if needed
        if img.mode != 'RGB':
            bg = Image.new('RGB', img.size, (255, 255, 255))
            if img.mode == 'RGBA':
                bg.paste(img, mask=img.split()[3])
            else:
                bg.paste(img)
            img = bg

        # Draw black boxes over matched text
        if i in matches_by_page and matches_by_page[i]['rects']:
            draw = ImageDraw.Draw(img)
            seen = set()
            for (x0, y0, x1, y1) in matches_by_page[i]['rects']:
                # Scale pdfplumber coords (72 DPI) to rendered image coords
                sx0 = int(x0 * scale)
                sy0 = int(y0 * scale)
                sx1 = int(x1 * scale)
                sy1 = int(y1 * scale)
                key = (sx0, sy0, sx1, sy1)
                if key not in seen:
                    seen.add(key)
                    draw.rectangle([sx0 - 2, sy0 - 2, sx1 + 2, sy1 + 2], fill='black')

        page_images.append(img)

    # Step 3: Save all page images as a temporary PDF
    tmp_img_pdf = output_path + ".tmp"
    if page_images:
        first = page_images[0]
        rest = page_images[1:] if len(page_images) > 1 else []
        first.save(tmp_img_pdf, "PDF", save_all=True, append_images=rest, resolution=render_dpi)

    # Step 4: Lock the PDF — apply user-chosen restrictions
    try:
        if restrictions is None:
            restrictions = {'allow_printing': True, 'allow_copying': False, 'allow_editing': False}
        
        pdf_out = pikepdf.Pdf.open(tmp_img_pdf)
        perms = pikepdf.Permissions(
            extract=restrictions.get('allow_copying', False),
            print_lowres=restrictions.get('allow_printing', True),
            print_highres=restrictions.get('allow_printing', True),
            modify_annotation=restrictions.get('allow_editing', False),
            modify_other=restrictions.get('allow_editing', False)
        )
        pdf_out.save(output_path, encryption=pikepdf.Encryption(
            owner="mypdf_redact_owner_key",
            user="",
            R=6,
            allow=perms
        ))
    except Exception:
        # Fallback: just use the image PDF as-is
        import shutil
        shutil.copy2(tmp_img_pdf, output_path)
    finally:
        try:
            Path(tmp_img_pdf).unlink(missing_ok=True)
        except Exception:
            pass

    total_redacted = sum(len(v['rects']) for v in matches_by_page.values())
    return total_redacted


def _add_char_rects_for_match(chars, full_text, start, end, rects):
    """Map a regex match (start, end) in full_text back to character bounding boxes."""
    # Build index: map each character position in extracted text to a char object
    # pdfplumber chars have 'x0', 'top', 'x1', 'bottom' keys
    text_idx = 0
    char_map = {}
    for ch in chars:
        ch_text = ch.get('text', '')
        if ch_text:
            char_map[text_idx] = ch
            text_idx += 1

    # Collect bounding boxes for the matched range
    match_chars = []
    for pos in range(start, end):
        if pos in char_map:
            match_chars.append(char_map[pos])

    if not match_chars:
        return

    # Group consecutive chars into line-based rectangles
    # (chars on the same line can be merged into one rect)
    current_group = [match_chars[0]]
    for ch in match_chars[1:]:
        prev = current_group[-1]
        # Same line if tops are close
        if abs(float(ch['top']) - float(prev['top'])) < 3:
            current_group.append(ch)
        else:
            _emit_rect(current_group, rects)
            current_group = [ch]
    _emit_rect(current_group, rects)


def _emit_rect(char_group, rects):
    """Convert a group of chars on the same line into a bounding rect."""
    if not char_group:
        return
    x0 = min(float(c['x0']) for c in char_group)
    y0 = min(float(c['top']) for c in char_group)
    x1 = max(float(c['x1']) for c in char_group)
    y1 = max(float(c['bottom']) for c in char_group)
    rects.append((x0, y0, x1, y1))


# Common patterns for auto-redact
PATTERNS = {
    'email': r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}',
    'phone': r'[\+]?\d{1,4}[\s.-]?\(?\d{1,5}\)?[\s.-]?\d{3,10}(?:[\s.-]?\d{1,5})*',
    'ssn': r'\d{3}[-]?\d{2}[-]?\d{4}',
    'credit_card': r'\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}',
}
