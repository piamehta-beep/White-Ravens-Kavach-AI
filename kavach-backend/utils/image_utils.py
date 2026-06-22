import io
from PIL import Image


def validate_image(file_bytes: bytes) -> bool:
    """Return True if the bytes can be opened as an image, else False."""
    if not file_bytes:
        return False
    try:
        img = Image.open(io.BytesIO(file_bytes))
        img.verify()
        return True
    except Exception:
        return False


def prepare_image_for_gemini(file_bytes: bytes) -> Image.Image:
    """Open, normalise and resize an uploaded image for Gemini.

    - Validates the bytes are a real image
    - Converts to RGB (flattens PNG transparency)
    - Downscales to a max width of 1024px keeping aspect ratio

    Raises ValueError if the bytes are not a valid image.
    """
    if not validate_image(file_bytes):
        raise ValueError("Invalid or unreadable image file")

    image = Image.open(io.BytesIO(file_bytes))

    if image.mode != "RGB":
        image = image.convert("RGB")

    max_width = 1024
    if image.width > max_width:
        ratio = max_width / float(image.width)
        new_height = int(image.height * ratio)
        image = image.resize((max_width, new_height), Image.LANCZOS)

    return image
