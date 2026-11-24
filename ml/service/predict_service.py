"""
Inference & Prediction Service Module for EDPS.
Accepts student feature payload, runs inference against trained ML model,
and returns KNN classification scores with feature attribution.
"""

from typing import Dict, Any, List, Optional
import os
import sys
from pathlib import Path
from datetime import datetime
import pandas as pd
import numpy as np
import joblib

# Add ml root to pythonpath
ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from preprocessing.feature_engineering import FeatureEngineer

# Centralized risk configuration. Single source of truth for risk category
# thresholds shared by the prediction service and any downstream consumers.
RISK_CONFIG = {
    "high_threshold": 0.65,
    "medium_threshold": 0.35,
    "labels": ["LOW", "MEDIUM", "HIGH"],
}


def classify_risk(probability: float) -> str:
    """Maps a dropout probability to a risk category using centralized thresholds."""
    if probability >= RISK_CONFIG["high_threshold"]:
        return "HIGH"
    if probability >= RISK_CONFIG["medium_threshold"]:
        return "MEDIUM"
    return "LOW"


class DropoutPredictionService:
    """
    Serves dropout risk predictions to the Spring Boot backend REST layer.
    """

    def __init__(self, model_path: Optional[str] = None):
        self.model_path = model_path or os.path.join(ML_ROOT, "models", "dropout_model.joblib")
        self.model_data = None
        self.pipeline = None
        self.model_version = "unavailable"
        self.load_model()

    def load_model(self) -> bool:
        """
        Loads the serialized model artifact from disk. The model version is
        always derived from the artifact metadata so the reported version can
        never drift from the deployed artifact.
        """
        if os.path.exists(self.model_path):
            try:
                self.model_data = joblib.load(self.model_path)
                self.pipeline = self.model_data["pipeline"]
                self.model_version = self.model_data.get("model_version", "unknown-version")
                print(f"[EDPS ML Service] Successfully loaded model: {self.model_version}")
                return True
            except Exception as e:
                print(f"[EDPS ML Service] Error loading model from {self.model_path}: {e}")
                return False
        else:
            print(f"[EDPS ML Service] Model artifact not found at: {self.model_path}")
            return False

    def get_metadata(self) -> Dict[str, Any]:
        """Returns the full model artifact metadata (algorithm, metrics, features)."""
        if self.model_data is None:
            self.load_model()
        if self.model_data is None:
            return {"model_version": self.model_version, "status": "MODEL_NOT_LOADED"}
        metadata = {k: v for k, v in self.model_data.items() if k != "pipeline"}
        metadata["status"] = "LOADED"
        return metadata

    def predict_risk(self, student_features: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates dropout probability, classifies into risk tier,
        and identifies primary contributing risk factors.
        """
        if self.pipeline is None:
            if not self.load_model():
                raise RuntimeError("Trained ML model pipeline is not loaded.")

        # Build feature dictionary conforming to FeatureEngineer columns.
        # Missing required features are rejected rather than silently defaulted,
        # so a misconfigured caller never yields a fabricated prediction.
        required_features = [
            "attendance_percentage",
            "internal_assessment_marks",
            "unit_test_performance",
            "assignment_submission",
            "practical_marks",
            "backlog_history",
            "fee_pending_status",
            "family_income",
            "tenth_percentage",
            "twelfth_percentage",
            "parents_education",
            "distance_from_college",
        ]
        missing = [f for f in required_features if student_features.get(f) is None]
        if missing:
            raise ValueError(f"Missing required prediction features: {missing}")

        raw_features = {
            "attendance_percentage": float(student_features["attendance_percentage"]),
            "internal_assessment_marks": float(student_features["internal_assessment_marks"]),
            "unit_test_performance": float(student_features["unit_test_performance"]),
            "assignment_submission": float(student_features["assignment_submission"]),
            "practical_marks": float(student_features["practical_marks"]),
            "backlog_history": int(student_features["backlog_history"]),
            "fee_pending_status": int(student_features["fee_pending_status"]),
            "family_income": float(student_features["family_income"]),
            "tenth_percentage": float(student_features["tenth_percentage"]),
            "twelfth_percentage": float(student_features["twelfth_percentage"]),
            "parents_education": int(student_features["parents_education"]),
            "distance_from_college": float(student_features["distance_from_college"]),
        }

        # Create 1-row DataFrame
        df = pd.DataFrame([raw_features], columns=FeatureEngineer.FEATURE_COLUMNS)

        # Run pipeline inference
        probabilities = self.pipeline.predict_proba(df)[0]
        # probability of class 1 (dropout risk)
        dropout_prob = float(probabilities[1])

        # Risk category mapping from the KNN neighbor-vote score (single source of truth)
        risk_category = classify_risk(dropout_prob)

        # Explainability: Feature contribution analysis
        contributions = self._analyze_risk_factors(raw_features, dropout_prob)

        student_id = student_features.get("student_id")

        return {
            "student_id": student_id,
            "dropout_probability": round(dropout_prob, 4),
            "risk_category": risk_category,
            "model_version": self.model_version,
            "prediction_timestamp": datetime.now().isoformat(),
            "feature_importance": contributions,
            "notes": f"Classified as {risk_category} Risk with probability {round(dropout_prob * 100, 1)}%. Model: {self.model_version}",
            "status": "SUCCESS"
        }

    def _analyze_risk_factors(self, features: Dict[str, Any], prob: float) -> List[Dict[str, Any]]:
        factors = []

        # Attendance check (< 75% critical)
        att = features["attendance_percentage"]
        if att < 60.0:
            factors.append({"factor": "Attendance", "value": f"{att}%", "severity": "HIGH", "detail": "Critical attendance deficit below 60%"})
        elif att < 75.0:
            factors.append({"factor": "Attendance", "value": f"{att}%", "severity": "MEDIUM", "detail": "Attendance below institutional 75% threshold"})
        else:
            factors.append({"factor": "Attendance", "value": f"{att}%", "severity": "POSITIVE", "detail": "Satisfactory attendance"})

        # Backlogs check
        bl = features["backlog_history"]
        if bl >= 3:
            factors.append({"factor": "Backlogs", "value": f"{bl} subjects", "severity": "HIGH", "detail": "High backlog burden (>= 3 subjects)"})
        elif bl >= 1:
            factors.append({"factor": "Backlogs", "value": f"{bl} subjects", "severity": "MEDIUM", "detail": "Active pending backlogs"})
        else:
            factors.append({"factor": "Backlogs", "value": "0", "severity": "POSITIVE", "detail": "Zero active backlogs"})

        # Internal marks (< 45% critical)
        im = features["internal_assessment_marks"]
        if im < 45.0:
            factors.append({"factor": "Internal Exams", "value": f"{im}%", "severity": "HIGH", "detail": "Failing internal exam scores (< 45%)"})
        elif im < 60.0:
            factors.append({"factor": "Internal Exams", "value": f"{im}%", "severity": "MEDIUM", "detail": "Marginal internal performance (45-60%)"})
        else:
            factors.append({"factor": "Internal Exams", "value": f"{im}%", "severity": "POSITIVE", "detail": "Strong internal assessment scores"})

        # Fee status
        fee = features["fee_pending_status"]
        if fee == 1:
            factors.append({"factor": "Fee Compliance", "value": "Arrears Pending", "severity": "MEDIUM", "detail": "Institutional fees pending/overdue"})
        else:
            factors.append({"factor": "Fee Compliance", "value": "Cleared", "severity": "POSITIVE", "detail": "Tuition fees fully paid"})

        # Assignment submission
        asgn = features["assignment_submission"]
        if asgn < 60.0:
            factors.append({"factor": "Assignments", "value": f"{asgn}%", "severity": "MEDIUM", "detail": "Low assignment submission rate (< 60%)"})
        else:
            factors.append({"factor": "Assignments", "value": f"{asgn}%", "severity": "POSITIVE", "detail": "Consistent assignment submissions"})

        return factors


if __name__ == "__main__":
    service = DropoutPredictionService()
    test_sample = {
        "student_id": 1,
        "attendance_percentage": 82.5,
        "internal_assessment_marks": 74.0,
        "unit_test_performance": 78.0,
        "assignment_submission": 90.0,
        "practical_marks": 85.0,
        "backlog_history": 0,
        "fee_pending_status": 0,
        "family_income": 480000.0,
        "tenth_percentage": 88.5,
        "twelfth_percentage": 84.0,
        "parents_education": 2,
        "distance_from_college": 12.0
    }
    if service.pipeline:
        print("Test prediction:", service.predict_risk(test_sample))
    else:
        print("Service ready. Waiting for model training to complete.")
