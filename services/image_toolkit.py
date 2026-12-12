"""Image Toolkit Service - Format conversion, resize, crop, rotate, flip, compress, watermark"""
import io
from PIL import Image, ImageDraw, ImageFont, ImageOps

SUPPORTED_FORMATS = {
    'jpg': 'JPEG', 'jpeg': 'JPEG', 'png': 'PNG', 'webp': 'WEBP',
    'bmp': 'BMP', 'tiff': 'TIFF', 'tif': 'TIFF', 'gif': 'GIF'
}


def convert_image(input_path: str, target_format: str) -> bytes:
    """Convert image to target format."""
    fmt = SUPPORTED_FORMATS.get(target_format.lower(), 'PNG')
    img = Image.open(input_path)
    if img.mode == 'RGBA' and fmt == 'JPEG':
        bg = Image.new('RGB', img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[3])
        img = bg
    elif fmt == 'JPEG' and img.mode != 'RGB':
        img = img.convert('RGB')
    buf = io.BytesIO()
    img.save(buf, format=fmt, quality=95)
    return buf.getvalue()


def convert_heic(input_path: str) -> bytes:
    """Convert HEIC to JPG using pillow-heif."""
    try:
        from pillow_heif import register_heif_opener
        register_heif_opener()
    except ImportError:
        raise RuntimeError("pillow-heif not installed. Run: pip install pillow-heif")
    img = Image.open(input_path).convert('RGB')
    buf = io.BytesIO()
    img.save(buf, format='JPEG', quality=95)
    return buf.getvalue()


def convert_svg(input_path: str, width: int = None) -> bytes:
    """Convert SVG to PNG using cairosvg."""
    try:
        import cairosvg
    except ImportError:
        raise RuntimeError("cairosvg not installed. Run: pip install cairosvg")
    kwargs = {}
    if width:
        kwargs['output_width'] = width
    return cairosvg.svg2png(url=input_path, **kwargs)


def resize_image(input_path: str, width: int, height: int, maintain_aspect: bool = True) -> bytes:
    """Resize image to given dimensions."""
    img = Image.open(input_path)
    if maintain_aspect:
        img.thumbnail((width, height), Image.LANCZOS)
    else:
        img = img.resize((width, height), Image.LANCZOS)
    buf = io.BytesIO()
    fmt = img.format or ('PNG' if img.mode == 'RGBA' else 'PNG')
    img.save(buf, format='PNG')
    return buf.getvalue()


def crop_image(input_path: str, x: int, y: int, w: int, h: int) -> bytes:
    """Crop a region from the image."""
    img = Image.open(input_path)
    cropped = img.crop((x, y, x + w, y + h))
    buf = io.BytesIO()
    cropped.save(buf, format='PNG')
    return buf.getvalue()


def rotate_image(input_path: str, degrees: float) -> bytes:
    """Rotate image by degrees (counter-clockwise)."""
    img = Image.open(input_path)
    rotated = img.rotate(degrees, expand=True, fillcolor=(255, 255, 255) if img.mode == 'RGB' else None)
    buf = io.BytesIO()
    rotated.save(buf, format='PNG')
    return buf.getvalue()


def flip_image(input_path: str, direction: str = 'horizontal') -> bytes:
    """Flip image horizontally or vertically."""
    img = Image.open(input_path)
    if direction == 'horizontal':
        img = ImageOps.mirror(img)
    else:
        img = ImageOps.flip(img)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def compress_image(input_path: str, quality: int = 75, target_format: str = 'jpeg') -> bytes:
    """Compress image with quality control."""
    img = Image.open(input_path)
    fmt = SUPPORTED_FORMATS.get(target_format.lower(), 'JPEG')
    if fmt == 'JPEG' and img.mode != 'RGB':
        if img.mode == 'RGBA':
            bg = Image.new('RGB', img.size, (255, 255, 255))
            bg.paste(img, mask=img.split()[3])
            img = bg
        else:
            img = img.convert('RGB')
    buf = io.BytesIO()
    save_kwargs = {'format': fmt, 'quality': quality, 'optimize': True}
    if fmt == 'WEBP':
        save_kwargs['method'] = 6
    img.save(buf, **save_kwargs)
    return buf.getvalue()


def watermark_image(input_path: str, text: str, position: str = 'center',
                    opacity: float = 0.3, font_size: int = 40, color: str = '#ffffff') -> bytes:
    """Add text watermark to image."""
    img = Image.open(input_path).convert('RGBA')
    overlay = Image.new('RGBA', img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    try:
        font = ImageFont.truetype("arial.ttf", font_size)
    except (IOError, OSError):
        font = ImageFont.load_default()

    # Parse color
    r, g, b = 255, 255, 255
    if color.startswith('#') and len(color) == 7:
        r, g, b = int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16)

    alpha = int(255 * opacity)
    fill = (r, g, b, alpha)

    bbox = draw.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    iw, ih = img.size

    positions = {
        'center': ((iw - tw) // 2, (ih - th) // 2),
        'top-left': (20, 20),
        'top-right': (iw - tw - 20, 20),
        'bottom-left': (20, ih - th - 20),
        'bottom-right': (iw - tw - 20, ih - th - 20),
    }
    pos = positions.get(position, positions['center'])
    draw.text(pos, text, fill=fill, font=font)

    result = Image.alpha_composite(img, overlay).convert('RGB')
    buf = io.BytesIO()
    result.save(buf, format='PNG')
    return buf.getvalue()
