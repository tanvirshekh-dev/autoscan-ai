from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_env: str = "development"
    host: str = "0.0.0.0"
    port: int = 8000
    internal_api_key: str = "autoscan-internal-dev-key"
    ai_provider: str = "mock"  # "roboflow" | "huggingface" | "mock"
    roboflow_api_key: str = ""
    roboflow_model_id: str = ""
    roboflow_model_version: str = "1"
    hf_api_token: str = ""
    hf_model_id: str = ""
    min_confidence_threshold: float = 0.35
    uncertain_confidence_threshold: float = 0.55
    max_image_dimension: int = 2048
    min_image_width: int = 320
    min_image_height: int = 240

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
