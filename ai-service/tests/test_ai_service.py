from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health():
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json()["status"] == "ok"


def test_model_info():
    res = client.get("/model-info")
    assert res.status_code == 200
    data = res.json()
    assert "provider" in data
    assert "supported_classes" in data


def test_predict_requires_internal_key():
    res = client.post(
        "/predict",
        json={"inspection_id": "test-1", "images": [{"index": 0, "angle": "Front View"}]},
    )
    assert res.status_code == 401


def test_predict_mock_mode():
    res = client.post(
        "/predict",
        headers={"X-Internal-API-Key": "autoscan-internal-dev-key"},
        json={"inspection_id": "test-1", "images": [{"index": 0, "angle": "Front View"}]},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["is_mock"] is True
    assert body["provider_mode"] == "mock_demo"
    assert len(body["detections"]) >= 1
