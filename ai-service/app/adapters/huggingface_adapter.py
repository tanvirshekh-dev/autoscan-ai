import base64
from typing import List
import httpx
from app.adapters.base import BaseDamageAdapter
from app.core.config import settings
from app.pipelines.severity import classify_damage_severity
from app.schemas.prediction import BoundingBox, DamageDetection, ImageInput, PredictResponse


class HuggingFaceDamageAdapter(BaseDamageAdapter):
    provider_name = "huggingface"

    def __init__(self) -> None:
        self.model_name = settings.hf_model_id or "huggingface-unconfigured"
        self.model_version = "inference-api"
        self.supported_classes = ["Scratch", "Dent", "Crack", "Broken Part", "Glass Damage"]

    async def predict(self, images: List[ImageInput]) -> PredictResponse:
        if not settings.hf_api_token or not settings.hf_model_id:
            raise RuntimeError(
                "Hugging Face adapter selected, but HF_API_TOKEN or HF_MODEL_ID is not set."
            )

        detections: List[DamageDetection] = []
        endpoint = f"https://api-inference.huggingface.co/models/{self.model_name}"
        headers = {"Authorization": f"Bearer {settings.hf_api_token}"}

        async with httpx.AsyncClient(timeout=30.0) as client:
            for img in images:
                if img.image_base64:
                    raw_bytes = base64.b64decode(img.image_base64)
                elif img.url:
                    img_resp = await client.get(img.url)
                    img_resp.raise_for_status()
                    raw_bytes = img_resp.content
                else:
                    continue

                resp = await client.post(endpoint, headers=headers, content=raw_bytes)
                resp.raise_for_status()
                results = resp.json()
                if not isinstance(results, list):
                    continue

                img_w = img.width or 1
                img_h = img.height or 1

                for item in results:
                    score = float(item.get("score", 0.0))
                    if score < settings.min_confidence_threshold:
                        continue
                    box = item.get("box") or {}
                    xmin = float(box.get("xmin", 0)) / img_w
                    ymin = float(box.get("ymin", 0)) / img_h
                    xmax = float(box.get("xmax", 0)) / img_w
                    ymax = float(box.get("ymax", 0)) / img_h
                    label = str(item.get("label", "Damage"))
                    severity, action_type, needs_pro = classify_damage_severity(
                        damage_type=label,
                        confidence=score,
                    )
                    detections.append(
                        DamageDetection(
                            imageIndex=img.index,
                            angle=img.angle,
                            part=img.angle.replace(" View", ""),
                            damageType=label,
                            severity=severity,
                            confidence=round(score, 3),
                            bbox=BoundingBox(
                                x=max(0.0, round(xmin, 4)),
                                y=max(0.0, round(ymin, 4)),
                                width=max(0.0, round(xmax - xmin, 4)),
                                height=max(0.0, round(ymax - ymin, 4)),
                            ),
                            polygon=[],
                            visibleDamagePercent=None,
                            areaCalculationMethod="not_supported",
                            repairAction=f"Verify {label} at a qualified workshop.",
                            replaceOrRepair=action_type,
                            needsProfessionalInspection=needs_pro,
                            uncertain=score < settings.uncertain_confidence_threshold,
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
