from typing import List
import httpx
from app.adapters.base import BaseDamageAdapter
from app.core.config import settings
from app.pipelines.area_calc import calculate_visible_damage_percentage
from app.pipelines.severity import classify_damage_severity
from app.schemas.prediction import BoundingBox, DamageDetection, ImageInput, PredictResponse


class RoboflowDamageAdapter(BaseDamageAdapter):
    provider_name = "roboflow"

    def __init__(self) -> None:
        self.model_name = settings.roboflow_model_id or "roboflow-unconfigured"
        self.model_version = settings.roboflow_model_version or "1"
        self.supported_classes = [
            "Scratch",
            "Dent",
            "Crack",
            "Broken Bumper",
            "Broken Headlight",
            "Broken Taillight",
            "Paint Damage",
            "Glass Damage",
        ]

    async def predict(self, images: List[ImageInput]) -> PredictResponse:
        if not settings.roboflow_api_key or not settings.roboflow_model_id:
            raise RuntimeError(
                "Roboflow adapter selected, but ROBOFLOW_API_KEY or ROBOFLOW_MODEL_ID is not set."
            )

        detections: List[DamageDetection] = []
        endpoint = f"https://detect.roboflow.com/{self.model_name}/{self.model_version}"

        async with httpx.AsyncClient(timeout=25.0) as client:
            for img in images:
                params = {"api_key": settings.roboflow_api_key}
                if img.url:
                    resp = await client.post(endpoint, params={**params, "image": img.url})
                elif img.image_base64:
                    resp = await client.post(
                        endpoint,
                        params=params,
                        content=img.image_base64,
                        headers={"Content-Type": "application/x-www-form-urlencoded"},
                    )
                else:
                    continue

                resp.raise_for_status()
                data = resp.json()
                img_w = data.get("image", {}).get("width") or img.width or 1
                img_h = data.get("image", {}).get("height") or img.height or 1

                for pred in data.get("predictions", []):
                    conf = float(pred.get("confidence", 0.0))
                    if conf < settings.min_confidence_threshold:
                        continue

                    raw_class = str(pred.get("class", "Damage"))
                    cx = float(pred.get("x", 0.0)) / img_w
                    cy = float(pred.get("y", 0.0)) / img_h
                    w = float(pred.get("width", 0.0)) / img_w
                    h = float(pred.get("height", 0.0)) / img_h

                    polygon = [
                        [round(pt["x"] / img_w, 4), round(pt["y"] / img_h, 4)]
                        for pt in pred.get("points", [])
                    ]
                    visible_pct, area_method = calculate_visible_damage_percentage(
                        damage_polygon=polygon if polygon else None,
                        part_polygon=[[0.0, 0.0], [1.0, 0.0], [1.0, 1.0], [0.0, 1.0]] if polygon else None,
                    )
                    severity, action_type, needs_pro = classify_damage_severity(
                        damage_type=raw_class,
                        confidence=conf,
                        visible_damage_percent=visible_pct,
                    )

                    detections.append(
                        DamageDetection(
                            imageIndex=img.index,
                            angle=img.angle,
                            part=img.angle.replace(" View", ""),
                            damageType=raw_class,
                            severity=severity,
                            confidence=round(conf, 3),
                            bbox=BoundingBox(
                                x=max(0.0, round(cx - w / 2, 4)),
                                y=max(0.0, round(cy - h / 2, 4)),
                                width=min(1.0, round(w, 4)),
                                height=min(1.0, round(h, 4)),
                            ),
                            polygon=polygon,
                            visibleDamagePercent=visible_pct,
                            areaCalculationMethod=area_method,
                            repairAction=f"Recommended {action_type.lower()} assessment for {raw_class}.",
                            replaceOrRepair=action_type,
                            needsProfessionalInspection=needs_pro,
                            uncertain=conf < settings.uncertain_confidence_threshold,
                        )
                    )

        return PredictResponse(
            vehicle_detected=True,
            ai_model=self.model_name,
            ai_model_version=self.model_version,
            provider_mode=self.provider_name,
            is_mock=False,
            detections=detections,
            notes="" if detections else "No damage met the configured confidence threshold.",
        )
