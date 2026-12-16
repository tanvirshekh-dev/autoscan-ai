from abc import ABC, abstractmethod
from typing import List
from app.schemas.prediction import ImageInput, PredictResponse


class BaseDamageAdapter(ABC):
    provider_name: str
    model_name: str
    model_version: str
    supported_classes: List[str]

    @abstractmethod
    async def predict(self, images: List[ImageInput]) -> PredictResponse:
        raise NotImplementedError
