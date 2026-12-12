"""Image Editing Service - Brightness, contrast, saturation, filters, blur, sharpen, auto-enhance"""
import io
from PIL import Image, ImageEnhance, ImageFilter, ImageOps


def adjust_image(input_path: str, brightness: float = 1.0, contrast: float = 1.0,
                 saturation: float = 1.0, sharpness: float = 1.0) -> bytes:
    """Adjust brightness, contrast, saturation, and sharpness."""
    img = Image.open(input_path)
    if img.mode == 'RGBA':
        alpha = img.split()[3]
        img = img.convert('RGB')
    else:
        alpha = None
        img = img.convert('RGB')

    if brightness != 1.0:
        img = ImageEnhance.Brightness(img).enhance(brightness)
    if contrast != 1.0:
        img = ImageEnhance.Contrast(img).enhance(contrast)
    if saturation != 1.0:
        img = ImageEnhance.Color(img).enhance(saturation)
    if sharpness != 1.0:
        img = ImageEnhance.Sharpness(img).enhance(sharpness)

    if alpha:
        img = img.convert('RGBA')
        img.putalpha(alpha)

    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def apply_blur(input_path: str, radius: float = 5.0) -> bytes:
    """Apply Gaussian blur."""
    img = Image.open(input_path)
    blurred = img.filter(ImageFilter.GaussianBlur(radius=radius))
    buf = io.BytesIO()
    blurred.save(buf, format='PNG')
    return buf.getvalue()


def apply_filter(input_path: str, filter_name: str) -> bytes:
    """Apply a named color filter."""
    img = Image.open(input_path).convert('RGB')

    if filter_name == 'grayscale':
        img = ImageOps.grayscale(img).convert('RGB')
    elif filter_name == 'sepia':
        gray = ImageOps.grayscale(img)
        sepia = Image.merge('RGB', (
            gray.point(lambda x: min(255, int(x * 1.2 + 40))),
            gray.point(lambda x: min(255, int(x * 1.0 + 20))),
            gray.point(lambda x: min(255, int(x * 0.8))),
        ))
        img = sepia
    elif filter_name == 'vintage':
        img = ImageEnhance.Color(img).enhance(0.6)
        img = ImageEnhance.Contrast(img).enhance(1.2)
        img = ImageEnhance.Brightness(img).enhance(0.9)
        # Warm tint
        r, g, b = img.split()
        r = r.point(lambda x: min(255, int(x * 1.1 + 10)))
        b = b.point(lambda x: int(x * 0.85))
        img = Image.merge('RGB', (r, g, b))
    elif filter_name == 'cool':
        r, g, b = img.split()
        r = r.point(lambda x: int(x * 0.9))
        b = b.point(lambda x: min(255, int(x * 1.15 + 10)))
        img = Image.merge('RGB', (r, g, b))
    elif filter_name == 'warm':
        r, g, b = img.split()
        r = r.point(lambda x: min(255, int(x * 1.15 + 10)))
        b = b.point(lambda x: int(x * 0.85))
        img = Image.merge('RGB', (r, g, b))
    elif filter_name == 'invert':
        img = ImageOps.invert(img)
    elif filter_name == 'posterize':
        img = ImageOps.posterize(img, bits=3)
    elif filter_name == 'solarize':
        img = ImageOps.solarize(img, threshold=128)
    elif filter_name == 'emboss':
        img = img.filter(ImageFilter.EMBOSS)
    elif filter_name == 'edge':
        img = img.filter(ImageFilter.FIND_EDGES)

    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def adjust_temperature(input_path: str, temperature: float = 0.0, tint: float = 0.0) -> bytes:
    """Adjust color temperature (warm/cool) and tint (green/magenta).
    temperature: -100 to 100 (negative=cool, positive=warm)
    tint: -100 to 100 (negative=green, positive=magenta)
    """
    img = Image.open(input_path).convert('RGB')
    r, g, b = img.split()

    # Temperature: shift red/blue
    temp_factor = temperature / 100.0
    if temp_factor > 0:
        r = r.point(lambda x: min(255, int(x + temp_factor * 30)))
        b = b.point(lambda x: max(0, int(x - temp_factor * 30)))
    else:
        r = r.point(lambda x: max(0, int(x + temp_factor * 30)))
        b = b.point(lambda x: min(255, int(x - temp_factor * 30)))

    # Tint: shift green/magenta
    tint_factor = tint / 100.0
    if tint_factor > 0:
        g = g.point(lambda x: max(0, int(x - tint_factor * 20)))
    else:
        g = g.point(lambda x: min(255, int(x - tint_factor * 20)))

    img = Image.merge('RGB', (r, g, b))
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()


def auto_enhance(input_path: str) -> bytes:
    """One-click auto-enhancement: auto contrast, auto color balance, mild sharpen."""
    img = Image.open(input_path).convert('RGB')
    img = ImageOps.autocontrast(img, cutoff=1)
    img = ImageEnhance.Color(img).enhance(1.15)
    img = ImageEnhance.Sharpness(img).enhance(1.3)
    img = ImageEnhance.Brightness(img).enhance(1.05)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return buf.getvalue()
