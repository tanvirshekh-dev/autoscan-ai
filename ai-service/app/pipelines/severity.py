from typing import Optional
from app.core.config import settings


def classify_damage_severity(
    damage_type: str,
    confidence: float,
    visible_damage_percent: Optional[float] = None,
    part_broken_or_displaced: bool = False,
) -> tuple[str, str, bool]:
    """
    Classify visible damage into Minor, Moderate, Severe, or Uncertain / Needs Manual Inspection.
    Returns (severity, replace_or_repair, needs_professional_inspection).
    """
    if confidence < settings.uncertain_confidence_threshold:
        return (
            "Uncertain / Needs Manual Inspection",
            "Manual Inspection Required",
            True,
        )

    lower_type = damage_type.lower()
    if part_broken_or_displaced or "broken" in lower_type or "glass" in lower_type:
        return ("Severe", "Replace", True)

    if visible_damage_percent is not None:
        if visible_damage_percent >= 20.0:
            return ("Severe", "Replace", True)
        if visible_damage_percent >= 8.0 or "dent" in lower_type or "crack" in lower_type:
            return ("Moderate", "Repair", True)
        return ("Minor", "Repair", False)

    if "dent" in lower_type or "crack" in lower_type:
        return ("Moderate", "Repair", True)

    return ("Minor", "Repair", False)
