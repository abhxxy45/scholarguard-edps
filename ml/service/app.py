"""
FastAPI REST Microservice for EDPS Machine Learning Engine.
Exposes REST endpoints for the Spring Boot backend to request real-time
dropout risk predictions, inspect model health, and retrieve evaluation metrics.
Runs on port 5001.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
import os
import json
import sys
from pathlib import Path

# Add ml root to pythonpath
ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

try:
    from ml.service.predict_service import DropoutPredictionService
except ImportError:
    from service.predict_service import DropoutPredictionService

app = FastAPI(
    title="EDPS Machine Learning Prediction Service",
    description="Microservice providing real-time early dropout risk classification and feature attribution",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

prediction_service = DropoutPredictionService()


class StudentFeaturePayload(BaseModel):
    student_id: Optional[int] = None
    attendance_percentage: float = Field(..., ge=0.0, le=100.0)
    internal_assessment_marks: float = Field(..., ge=0.0, le=100.0)
    unit_test_performance: float = Field(..., ge=0.0, le=100.0)
    assignment_submission: float = Field(..., ge=0.0, le=100.0)
    practical_marks: float = Field(..., ge=0.0, le=100.0)
    backlog_history: int = Field(..., ge=0)
    fee_pending_status: int = Field(..., ge=0, le=1)
    family_income: float = Field(..., ge=0.0)
    tenth_percentage: float = Field(..., ge=0.0, le=100.0)
    twelfth_percentage: float = Field(..., ge=0.0, le=100.0)
    parents_education: int = Field(..., ge=0, le=3)
    distance_from_college: float = Field(..., ge=0.0)


@app.get("/")
def root():
    return {
        "service": "EDPS Machine Learning Prediction Microservice",
        "status": "ONLINE",
        "model_version": prediction_service.model_version,
        "is_model_loaded": prediction_service.pipeline is not None
    }


@app.get("/health")
def health():
    is_loaded = prediction_service.pipeline is not None or prediction_service.load_model()
    return {
        "status": "HEALTHY" if is_loaded else "MODEL_NOT_READY",
        "model_loaded": is_loaded,
        "model_version": prediction_service.model_version
    }


@app.get("/model-info")
def model_info():
    # Prefer live metadata from the loaded artifact; fall back to the metrics
    # file only when the artifact is unavailable. Never fabricate a model name.
    metadata = prediction_service.get_metadata()
    if metadata.get("status") == "LOADED":
        return {
            "selected_model": metadata.get("algorithm", "unknown"),
            "model_version": metadata.get("model_version", "unknown"),
            "status": "Model artifact loaded from disk",
            "metrics": metadata.get("metrics", {}),
            "feature_names": metadata.get("feature_names", []),
        }
    metrics_path = os.path.join(ML_ROOT, "evaluation", "model_metrics.json")
    if os.path.exists(metrics_path):
        with open(metrics_path, "r") as f:
            return json.load(f)
    return {
        "selected_model": "unknown",
        "status": "Model artifact and metrics file unavailable"
    }


@app.post("/predict")
def predict(payload: StudentFeaturePayload):
    try:
        payload_data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        result = prediction_service.predict_risk(payload_data)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
