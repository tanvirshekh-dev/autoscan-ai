from typing import List, Optional, Tuple


def polygon_area_normalized(polygon: List[List[float]]) -> float:
    """Shoelace formula on normalized [x, y] polygon coordinates."""
    if len(polygon) < 3:
        return 0.0
    area = 0.0
    n = len(polygon)
    for i in range(n):
        x1, y1 = polygon[i]
        x2, y2 = polygon[(i + 1) % n]
        area += x1 * y2 - x2 * y1
    return abs(area) / 2.0


def calculate_visible_damage_percentage(
    damage_mask_pixels: Optional[int] = None,
    visible_part_pixels: Optional[int] = None,
    damage_polygon: Optional[List[List[float]]] = None,
    part_polygon: Optional[List[List[float]]] = None,
) -> Tuple[Optional[float], str]:
    """
    Visible Damage Area Percentage = (Damage Mask Pixels / Visible Car Part Pixels) * 100.
    Applies strictly to the visible photographed car part, never the whole vehicle.
    """
    if damage_mask_pixels is not None and visible_part_pixels and visible_part_pixels > 0:
        pct = min(100.0, max(0.0, (damage_mask_pixels / visible_part_pixels) * 100.0))
        return round(pct, 2), "segmentation_mask"

    if damage_polygon and part_polygon:
        dmg_area = polygon_area_normalized(damage_polygon)
        part_area = polygon_area_normalized(part_polygon)
        if part_area > 0:
            pct = min(100.0, max(0.0, (dmg_area / part_area) * 100.0))
            return round(pct, 2), "segmentation_mask"

    return None, "not_supported"
