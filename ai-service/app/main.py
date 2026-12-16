from fastapi import Depends, FastAPI, HTTPException
from app.adapters.huggingface_adapter import HuggingFaceDamageAdapter
from app.adapters.mock_adapter import MockDamageAdapter
from app.adapters.roboflow_adapter import RoboflowDamageAdapter
from app.core.config import settings
from app.core.security import verify_internal_api_key
from app.pipelines.image_validator import decode_and_validate_image
from app.schemas.prediction import PredictRequest, PredictResponse

app = FastAPI(
    title="AutoScan AI Vision Service",
    version="1.0.0",
    description="Provider-independent vehicle damage detection & segmentation microservice.",
)


def get_adapter():
    provider = settings.ai_provider.lower()
    if provider == "roboflow":
        return RoboflowDamageAdapter()
    if provider == "huggingface":
        return HuggingFaceDamageAdapter()
    return MockDamageAdapter()


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "autoscan-ai-vision",
        "provider": settings.ai_provider,
    }


@app.get("/model-info")
def model_info():
    adapter = get_adapter()
    return {
        "provider": adapter.provider_name,
        "model_name": adapter.model_name,
        "model_version": adapter.model_version,
        "supported_classes": adapter.supported_classes,
        "min_confidence_threshold": settings.min_confidence_threshold,
        "uncertain_confidence_threshold": settings.uncertain_confidence_threshold,
        "is_mock": adapter.provider_name == "mock_demo",
    }


@app.post("/predict", response_model=PredictResponse, dependencies=[Depends(verify_internal_api_key)])
async def predict(payload: PredictRequest):
    for img in payload.images:
        if img.image_base64:
            try:
                decode_and_validate_image(img.image_base64)
            except Exception as exc:
                raise HTTPException(status_code=400, detail=f"Image {img.index} invalid: {exc}") from exc

    adapter = get_adapter()
    try:
        return await adapter.predict(payload.images)
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI adapter error: {exc}") from exc
