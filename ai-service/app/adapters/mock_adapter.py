from typing import List
from app.adapters.base import BaseDamageAdapter
from app.pipelines.area_calc import calculate_visible_damage_percentage
from app.pipelines.severity import classify_damage_severity
from app.schemas.prediction import BoundingBox, DamageDetection, ImageInput, PredictResponse


class MockDamageAdapter(BaseDamageAdapter):
    provider_name = "mock_demo"
    model_name = "AutoScan-Demo-Mock-Pipeline"
    model_version = "0.1.0-mock"
    supported_classes = [
        "Scratch (Demo)",
        "Dent (Demo)",
        "Crack (Demo)",
        "Paint Damage (Demo)",
    ]

    async def predict(self, images: List[ImageInput]) -> PredictResponse:
        detections: List[DamageDetection] = []

        for img in images:
            if img.angle == "Rear View":
                poly = [[0.28, 0.62], [0.7, 0.62], [0.68, 0.82], [0.3, 0.81]]
                part_poly = [[0.15, 0.5], [0.85, 0.5], [0.85, 0.88], [0.15, 0.88]]
                pct, method = calculate_visible_damage_percentage(
                    damage_polygon=poly, part_polygon=part_poly
                )
                sev, act, pro = classify_damage_severity("Crack", 0.81, pct)
                detections.append(
                    DamageDetection(
                        imageIndex=img.index,
                        angle=img.angle,
                        part="Rear Bumper",
                        damageType="Crack",
                        severity=sev,
                        confidence=0.81,
                        bbox=BoundingBox(x=0.28, y=0.62, width=0.42, height=0.2),
                        polygon=poly,
                        visibleDamagePercent=pct,
                        areaCalculationMethod=method,
                        repairAction="Assess bumper mounting brackets and consider bumper replacement.",
                        replaceOrRepair=act,
                        needsProfessionalInspection=pro,
                        uncertain=False,
                    )
                )
            else:
                poly = [[0.22, 0.58], [0.58, 0.58], [0.56, 0.78], [0.24, 0.79]]
                part_poly = [[0.1, 0.48], [0.9, 0.48], [0.9, 0.88], [0.1, 0.88]]
                pct, method = calculate_visible_damage_percentage(
                    damage_polygon=poly, part_polygon=part_poly
                )
                sev, act, pro = classify_damage_severity("Dent", 0.84, pct)
                detections.append(
                    DamageDetection(
                        imageIndex=img.index,
                        angle=img.angle,
                        part="Front Bumper",
                        damageType="Dent",
                        severity=sev,
                        confidence=0.84,
                        bbox=BoundingBox(x=0.22, y=0.58, width=0.36, height=0.22),
                        polygon=poly,
                        visibleDamagePercent=pct,
                        areaCalculationMethod=method,
                        repairAction="Heat reshape, dent pull, primer & spot repaint assessment.",
                        replaceOrRepair=act,
                        needsProfessionalInspection=pro,
                        uncertain=False,
                    )
                )

        return PredictResponse(
            vehicle_detected=True,
            ai_model=self.model_name,
            ai_model_version=self.model_version,
            provider_mode=self.provider_name,
            is_mock=True,
            detections=detections,
            notes="MOCK / DEMO MODE: Set AI_PROVIDER=roboflow or huggingface with a commercially licensed model key for live CV inference.",
        )
