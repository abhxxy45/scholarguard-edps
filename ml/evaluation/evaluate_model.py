"""
Model Evaluation and Performance Validation Module for EDPS.
Computes real classification evaluation metrics using scikit-learn metrics suite:
Accuracy, Precision, Recall, F1-Score, ROC-AUC, and Confusion Matrix.
"""

from typing import Dict, Any, Optional
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix
)


class ModelEvaluator:
    """
    Evaluates classification models against test partitions.
    """

    @staticmethod
    def compute_metrics(y_true: np.ndarray, y_pred: np.ndarray, y_prob: Optional[np.ndarray] = None) -> Dict[str, Any]:
        """
        Calculates authentic classification metrics directly using scikit-learn.
        """
        acc = float(accuracy_score(y_true, y_pred))
        prec = float(precision_score(y_true, y_pred, zero_division=0))
        rec = float(recall_score(y_true, y_pred, zero_division=0))
        f1 = float(f1_score(y_true, y_pred, zero_division=0))

        cm = confusion_matrix(y_true, y_pred).tolist()

        roc_auc = None
        if y_prob is not None:
            try:
                # If binary probability 2D array, take positive class column
                prob_vec = y_prob[:, 1] if len(y_prob.shape) == 2 and y_prob.shape[1] == 2 else y_prob
                roc_auc = float(roc_auc_score(y_true, prob_vec))
            except Exception:
                roc_auc = None

        metrics = {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(roc_auc, 4) if roc_auc is not None else None,
            "confusion_matrix": cm,
            "sample_count": len(y_true)
        }
        return metrics


if __name__ == "__main__":
    y_t = np.array([0, 1, 0, 0, 1, 1, 0, 1])
    y_p = np.array([0, 1, 0, 0, 1, 0, 0, 1])
    res = ModelEvaluator.compute_metrics(y_t, y_p)
    print("Test Evaluation Metrics:", res)
