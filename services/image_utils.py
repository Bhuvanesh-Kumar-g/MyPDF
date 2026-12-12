"""Image Utility Service - QR code, Base64, palette, metadata strip, text overlay, pixelate, thumbnails, borders, collage"""
import io
import base64
import json
from PIL import Image, ImageDraw, ImageFont, ImageOps
from collections import Counter


def strip_metadata(input_path: str) -> bytes:
    """Remove all EXIF/metadata from image."""
    img = Image.open(input_path)
    clean = Image.new(img.mode, img.size)
    clean.putdata(list(img.getdata()))
    buf = io.BytesIO()
    clean.save(buf, format='PNG')
    return buf.getvalue()


def image_to_base64(input_path: str, fmt: str = 'png') -> str:
    """Convert image to Base64 data URI string."""
    img = Image.open(input_path)
    if img.mode == 'RGBA' and fmt.lower() == 'jpeg':
        bg = Image.new('RGB', img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    buf = io.BytesIO()
    pil_fmt = {'jpg': 'JPEG', 'jpeg': 'JPEG', 'png': 'PNG', 'webp': 'WEBP'}.get(fmt.lower(), 'PNG')
    img.save(buf, format=pil_fmt)
    b64 = base64.b64encode(buf.getvalue()).decode('utf-8')
    mime = {'JPEG': 'image/jpeg', 'PNG': 'image/png', 'WEBP': 'image/webp'}.get(pil_fmt, 'image/png')
    return f"data:{mime};base64,{b64}"


def generate_qr(text: str, size: int = 300, fg_color: str = '#000000', bg_color: str = '#ffffff') -> bytes:
    """Generate a QR code image."""
    try:
        import qrcode
        from qrcode.image.pil import PilImage
    except ImportError:
        raise RuntimeError("qrcode not installed. Run: pip install qrcode[pil]")

    qr = qrcode.QRCode(version=None, error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=10, border=2)
    qr.add_data(text)
    qr.make(fit=True)

    fg = tuple(int(fg_color.lstrip('#')[i:i+2], 16) for i in (0, 2, 4))
    bg = tuple(int(bg_color.lstrip('#')[i:i+2], 16) for i in (0, 2, 4))

    img = qr.make_image(image_factory=PilImage, fill_color=fg, back_color=bg).convert('RGB')
    img = img.resize((size, size), Image.NEAREST)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def extract_palette(input_path: str, num_colors: int = 6) -> dict:
    """Extract dominant colors from an image using quantization."""
    img = Image.open(input_path).convert('RGB')
    # Resize for speed
    img.thumbnail((200, 200), Image.LANCZOS)
    # Quantize
    quantized = img.quantize(colors=num_colors, method=Image.Quantize.MEDIANCUT)
    palette_data = quantized.getpalette()
    # Get color counts
    color_counts = Counter(quantized.getdata())
    total = sum(color_counts.values())

    colors = []
    for idx, count in color_counts.most_common(num_colors):
        r, g, b = palette_data[idx*3], palette_data[idx*3+1], palette_data[idx*3+2]
        hex_color = f"#{r:02x}{g:02x}{b:02x}"
        colors.append({
            'hex': hex_color,
            'rgb': f"rgb({r},{g},{b})",
            'percent': round(count / total * 100, 1)
        })
    return {'colors': colors, 'total_pixels': total}


def add_text_overlay(input_path: str, text: str, x: int, y: int,
                     font_size: int = 32, color: str = '#ffffff',
                     bg_color: str = '', stroke_color: str = '#000000',
                     stroke_width: int = 2) -> bytes:
    """Add text overlay (captions/memes) to image."""
    img = Image.open(input_path).convert('RGBA')
    overlay = Image.new('RGBA', img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except (IOError, OSError):
        font = ImageFont.load_default()

    r, g, b = 255, 255, 255
    if color.startswith('#') and len(color) >= 7:
        r, g, b = int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16)

    sr, sg, sb = 0, 0, 0
    if stroke_color.startswith('#') and len(stroke_color) >= 7:
        sr, sg, sb = int(stroke_color[1:3], 16), int(stroke_color[3:5], 16), int(stroke_color[5:7], 16)

    # Draw background rect if specified
    if bg_color and bg_color.startswith('#') and len(bg_color) >= 7:
        br, bg_val, bb = int(bg_color[1:3], 16), int(bg_color[3:5], 16), int(bg_color[5:7], 16)
        bbox = draw.textbbox((x, y), text, font=font)
        pad = 8
        draw.rectangle([bbox[0]-pad, bbox[1]-pad, bbox[2]+pad, bbox[3]+pad],
                       fill=(br, bg_val, bb, 180))

    draw.text((x, y), text, fill=(r, g, b, 255), font=font,
              stroke_width=stroke_width, stroke_fill=(sr, sg, sb, 255))

    result = Image.alpha_composite(img, overlay).convert('RGB')
    buf = io.BytesIO()
    result.save(buf, format='PNG')
    return buf.getvalue()


def pixelate_area(input_path: str, x: int, y: int, w: int, h: int, block_size: int = 10) -> bytes:
    """Pixelate a specific area of the image."""
    img = Image.open(input_path)
    region = img.crop((x, y, x + w, y + h))
    small = region.resize((max(1, w // block_size), max(1, h // block_size)), Image.NEAREST)
    pixelated = small.resize((w, h), Image.NEAREST)
    img.paste(pixelated, (x, y))
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


THUMBNAIL_PRESETS = {
    'youtube': (1280, 720),
    'instagram-square': (1080, 1080),
    'instagram-story': (1080, 1920),
    'twitter': (1200, 675),
    'facebook': (1200, 630),
    'linkedin': (1200, 627),
}


def create_thumbnail(input_path: str, preset: str = 'youtube') -> bytes:
    """Create thumbnail at preset dimensions."""
    w, h = THUMBNAIL_PRESETS.get(preset, (1280, 720))
    img = Image.open(input_path).convert('RGB')
    img = ImageOps.fit(img, (w, h), method=Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def add_border(input_path: str, size: int = 20, color: str = '#000000') -> bytes:
    """Add a solid border around the image."""
    img = Image.open(input_path)
    r, g, b = 0, 0, 0
    if color.startswith('#') and len(color) >= 7:
        r, g, b = int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16)
    if img.mode == 'RGBA':
        bordered = ImageOps.expand(img, border=size, fill=(r, g, b, 255))
    else:
        bordered = ImageOps.expand(img, border=size, fill=(r, g, b))
    buf = io.BytesIO()
    bordered.save(buf, format='PNG')
    return buf.getvalue()


def canvas_resize(input_path: str, width: int, height: int,
                  bg_color: str = '#ffffff', position: str = 'center') -> bytes:
    """Resize canvas with padding (fit to size)."""
    img = Image.open(input_path)
    r, g, b = 255, 255, 255
    if bg_color.startswith('#') and len(bg_color) >= 7:
        r, g, b = int(bg_color[1:3], 16), int(bg_color[3:5], 16), int(bg_color[5:7], 16)

    canvas = Image.new('RGB', (width, height), (r, g, b))
    # Scale image to fit
    img.thumbnail((width, height), Image.LANCZOS)
    iw, ih = img.size

    positions = {
        'center': ((width - iw) // 2, (height - ih) // 2),
        'top-left': (0, 0),
        'top-right': (width - iw, 0),
        'bottom-left': (0, height - ih),
        'bottom-right': (width - iw, height - ih),
    }
    pos = positions.get(position, positions['center'])

    if img.mode == 'RGBA':
        canvas.paste(img, pos, mask=img.split()[3])
    else:
        canvas.paste(img, pos)

    buf = io.BytesIO()
    canvas.save(buf, format='PNG')
    return buf.getvalue()


def generate_responsive(input_path: str, scales: list = None) -> dict:
    """Generate responsive image sizes (1x, 2x, 3x). Returns dict of scale->base64."""
    if scales is None:
        scales = [1, 2, 3]
    img = Image.open(input_path)
    base_w, base_h = img.size
    results = {}
    for scale in scales:
        w, h = base_w // max(scales) * scale, base_h // max(scales) * scale
        resized = img.resize((max(1, w), max(1, h)), Image.LANCZOS)
        buf = io.BytesIO()
        resized.save(buf, format='PNG')
        b64 = base64.b64encode(buf.getvalue()).decode('utf-8')
        results[f"{scale}x"] = {
            'width': max(1, w), 'height': max(1, h),
            'size_bytes': len(buf.getvalue()),
            'data': f"data:image/png;base64,{b64}"
        }
    return results


def create_collage(image_paths: list, cols: int = 2, gap: int = 10, bg_color: str = '#ffffff') -> bytes:
    """Create a grid collage from multiple images."""
    images = [Image.open(p) for p in image_paths]
    if not images:
        raise ValueError("No images provided")

    # Normalize sizes
    max_w = max(img.width for img in images)
    max_h = max(img.height for img in images)
    cell_w, cell_h = max_w, max_h

    rows = (len(images) + cols - 1) // cols
    canvas_w = cols * cell_w + (cols + 1) * gap
    canvas_h = rows * cell_h + (rows + 1) * gap

    r, g, b = 255, 255, 255
    if bg_color.startswith('#') and len(bg_color) >= 7:
        r, g, b = int(bg_color[1:3], 16), int(bg_color[3:5], 16), int(bg_color[5:7], 16)
    canvas = Image.new('RGB', (canvas_w, canvas_h), (r, g, b))

    for idx, img in enumerate(images):
        row, col = divmod(idx, cols)
        fitted = ImageOps.fit(img.convert('RGB'), (cell_w, cell_h), Image.LANCZOS)
        x = gap + col * (cell_w + gap)
        y = gap + row * (cell_h + gap)
        canvas.paste(fitted, (x, y))

    buf = io.BytesIO()
    canvas.save(buf, format='PNG')
    return buf.getvalue()
