"""
Read-only audit of the deployed EDPS KNN model artifact.

This script does not train, retrain, or overwrite any model artifact. It
reconstructs the documented 80/20 stratified hold-out split, evaluates the
existing serialized pipeline, and reports discrimination plus calibration
diagnostics. Output is written to existing_model_audit.json.
"""

import json
import os
import sys
from pathlib import Path
from typing import Any, Dict, List

import joblib
import numpy as np
import pandas as pd
from sklearn.calibration import calibration_curve
from sklearn.metrics import brier_score_loss, log_loss
from sklearn.model_selection import train_test_split

ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from evaluation.evaluate_model import ModelEvaluator
from preprocessing.data_cleaner import StudentDataCleaner
from preprocessing.feature_engineering import FeatureEngineer


def expected_calibration_error(y_true: np.ndarray, probabilities: np.ndarray, bins: int = 10) -> float:
    """Computes equal-width expected calibration error for diagnostic reporting."""
    edges = np.linspace(0.0, 1.0, bins + 1)
    ece = 0.0
    for index in range(bins):
        lower = edges[index]
        upper = edges[index + 1]
        if index == bins - 1:
            mask = (probabilities >= lower) & (probabilities <= upper)
        else:
            mask = (probabilities >= lower) & (probabilities < upper)
        count = int(mask.sum())
        if count == 0:
            continue
        confidence = float(probabilities[mask].mean())
        accuracy = float(y_true[mask].mean())
        ece += (count / len(probabilities)) * abs(accuracy - confidence)
    return float(ece)


def probability_distribution(probabilities: np.ndarray) -> Dict[str, Any]:
    rounded = np.round(probabilities, 6)
    unique_values, counts = np.unique(rounded, return_counts=True)
    ordered = sorted(
        ({"score": float(value), "count": int(count)} for value, count in zip(unique_values, counts)),
        key=lambda item: item["count"],
        reverse=True,
    )
    return {
        "unique_score_count": int(len(unique_values)),
        "most_common_scores": ordered[:10],
        "min": float(probabilities.min()),
        "max": float(probabilities.max()),
        "mean": float(probabilities.mean()),
    }


def main() -> None:
    artifact_path = ML_ROOT / "models" / "dropout_model.joblib"
    dataset_path = ML_ROOT / "datasets" / "raw" / "edps_student_training_data.csv"
    metrics_path = ML_ROOT / "evaluation" / "model_metrics.json"
    output_path = ML_ROOT / "evaluation" / "existing_model_audit.json"

    if not artifact_path.exists():
        raise FileNotFoundError(f"Model artifact not found: {artifact_path}")
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found: {dataset_path}")

    artifact = joblib.load(artifact_path)
    pipeline = artifact["pipeline"]
    feature_names = artifact.get("feature_names", FeatureEngineer.FEATURE_COLUMNS)

    raw_df = pd.read_csv(dataset_path)
    cleaned_df = StudentDataCleaner().clean_dataset(raw_df)
    X, y = FeatureEngineer().extract_features_and_target(cleaned_df, target_col="is_dropout")
    X = X[feature_names]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    y_pred = pipeline.predict(X_test)
    y_prob = pipeline.predict_proba(X_test)[:, 1]
    metrics = ModelEvaluator.compute_metrics(y_test.values, y_pred, y_prob)

    fraction_positive, mean_predicted = calibration_curve(
        y_test.values, y_prob, n_bins=10, strategy="uniform"
    )
    calibration_bins: List[Dict[str, float]] = [
        {"mean_predicted_score": round(float(pred), 6), "observed_positive_rate": round(float(obs), 6)}
        for pred, obs in zip(mean_predicted, fraction_positive)
    ]

    artifact_metrics = artifact.get("metrics", {})
    documented_metrics = {}
    if metrics_path.exists():
        with open(metrics_path, "r", encoding="utf-8") as handle:
            documented_metrics = json.load(handle).get("metrics_by_algorithm", {}).get(
                artifact.get("algorithm", ""), {}
            )

    audit = {
        "audit_type": "read_only_existing_artifact_evaluation",
        "artifact_path": str(artifact_path),
        "artifact_algorithm": artifact.get("algorithm"),
        "artifact_model_version": artifact.get("model_version"),
        "dataset_path": str(dataset_path),
        "dataset_rows": int(len(raw_df)),
        "cleaned_rows": int(len(cleaned_df)),
        "feature_count": int(len(feature_names)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "split": {"test_size": 0.20, "random_state": 42, "stratified": True},
        "test_class_distribution": {
            "negative": int((y_test == 0).sum()),
            "positive": int((y_test == 1).sum()),
        },
        "recomputed_metrics": metrics,
        "artifact_metrics": artifact_metrics,
        "documented_metrics": documented_metrics,
        "metrics_match_artifact": metrics == artifact_metrics,
        "metrics_match_documented": metrics == documented_metrics,
        "calibration": {
            "brier_score": round(float(brier_score_loss(y_test.values, y_prob)), 6),
            "log_loss": round(float(log_loss(y_test.values, y_prob, labels=[0, 1])), 6),
            "expected_calibration_error_10_bins": round(expected_calibration_error(y_test.values, y_prob), 6),
            "reliability_bins": calibration_bins,
        },
        "score_distribution": probability_distribution(y_prob),
        "interpretation": (
            "KNN predict_proba returns a local neighbor-vote fraction. It is a "
            "classification score, not a calibrated dropout probability. The "
            "reported discrimination metrics are valid for this hold-out split; "
            "percentage labels must not be described as calibrated probabilities."
        ),
    }

    with open(output_path, "w", encoding="utf-8") as handle:
        json.dump(audit, handle, indent=2)

    print(json.dumps(audit, indent=2))
    print(f"\nAudit report written to: {output_path}")


if __name__ == "__main__":
    main()
