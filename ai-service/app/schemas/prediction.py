from typing import List, Optional
from pydantic import BaseModel, Field


class ImageInput(BaseModel):
    index: int
    angle: str = "Front View"
    url: Optional[str] = None
    image_base64: Optional[str] = None
    mime_type: str = "image/jpeg"
    width: Optional[int] = None
    height: Optional[int] = None


class PredictRequest(BaseModel):
    inspection_id: str
    images: List[ImageInput] = Field(min_length=1)


class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float


class DamageDetection(BaseModel):
    imageIndex: int
    angle: str
    part: str
    damageType: str
    severity: str
    confidence: float
    bbox: BoundingBox
    polygon: List[List[float]] = Field(default_factory=list)
    visibleDamagePercent: Optional[float] = None
    areaCalculationMethod: str = "not_supported"
    repairAction: str = ""
    replaceOrRepair: str = "Repair"
    needsProfessionalInspection: bool = False
    uncertain: bool = False


class PredictResponse(BaseModel):
    vehicle_detected: bool
    ai_model: str
    ai_model_version: str
    provider_mode: str
    is_mock: bool
    detections: List[DamageDetection]
    notes: str = ""
