import base64
import io
from typing import Tuple
import cv2
import numpy as np
from PIL import Image
from app.core.config import settings


def decode_and_validate_image(image_base64: str) -> Tuple[Image.Image, dict]:
    """Decode base64 image, verify format & resolution, and compute sharpness/brightness metrics."""
    raw = base64.b64decode(image_base64)
    pil_img = Image.open(io.BytesIO(raw)).convert("RGB")
    width, height = pil_img.size

    if width < settings.min_image_width or height < settings.min_image_height:
        raise ValueError(
            f"Image resolution {width}x{height} below minimum {settings.min_image_width}x{settings.min_image_height}"
        )

    np_img = np.array(pil_img)
    gray = cv2.cvtColor(np_img, cv2.COLOR_RGB2GRAY)
    blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    brightness = float(np.mean(gray))

    warnings = []
    if blur_score < 40.0:
        warnings.append("Image appears blurry; confidence may be reduced.")
    if brightness < 35.0:
        warnings.append("Image is very dark; retake in daylight if possible.")

    return pil_img, {
        "width": width,
        "height": height,
        "blur_score": round(blur_score, 2),
        "brightness": round(brightness, 2),
        "warnings": warnings,
    }
