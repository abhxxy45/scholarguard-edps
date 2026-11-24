"""
Model Training Module for EDPS.
Trains and compares 5 candidate classification algorithms:
1. Decision Tree (DecisionTreeClassifier)
2. Random Forest (RandomForestClassifier)
3. Logistic Regression (LogisticRegression)
4. Naive Bayes (GaussianNB)
5. K-Nearest Neighbors (KNeighborsClassifier)

Evaluates performance using scikit-learn metrics, selects the optimal classifier,
and saves the serialized model pipeline artifact using Joblib.
"""

import os
import sys
import json
from pathlib import Path
from typing import Optional, Dict, Any, List
import pandas as pd
import numpy as np
import joblib

from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier

# Add ml root to pythonpath
ML_ROOT = Path(__file__).resolve().parent.parent
if str(ML_ROOT) not in sys.path:
    sys.path.insert(0, str(ML_ROOT))

from preprocessing.data_cleaner import StudentDataCleaner
from preprocessing.feature_engineering import FeatureEngineer
from evaluation.evaluate_model import ModelEvaluator


class DropoutModelTrainer:
    """
    Executes end-to-end supervised training, algorithm comparison, and artifact export.
    """

    def __init__(self, output_dir: Optional[str] = None):
        self.output_dir = Path(output_dir or os.path.join(ML_ROOT, "models"))
        self.output_dir.mkdir(parents=True, exist_ok=True)
        self.eval_dir = Path(os.path.join(ML_ROOT, "evaluation"))
        self.eval_dir.mkdir(parents=True, exist_ok=True)

        self.cleaner = StudentDataCleaner()
        self.fe = FeatureEngineer()

        # Define 5 candidate algorithms
        self.candidates = {
            "Decision Tree": DecisionTreeClassifier(
                max_depth=5,
                min_samples_split=10,
                random_state=42,
                class_weight="balanced"
            ),
            "Random Forest": RandomForestClassifier(
                n_estimators=120,
                max_depth=8,
                min_samples_split=6,
                random_state=42,
                class_weight="balanced"
            ),
            "Logistic Regression": LogisticRegression(
                max_iter=1000,
                random_state=42,
                class_weight="balanced"
            ),
            "Naive Bayes": GaussianNB(),
            "K-Nearest Neighbors": KNeighborsClassifier(
                n_neighbors=5,
                weights="distance"
            )
        }

    def train_and_evaluate(self, dataset_path: str) -> Dict[str, Any]:
        print(f"==================================================")
        print(f"EDPS MODEL TRAINING & ALGORITHM BENCHMARKING")
        print(f"Dataset: {dataset_path}")
        print(f"==================================================")

        if not os.path.exists(dataset_path):
            raise FileNotFoundError(f"Training dataset not found at: {dataset_path}")

        # 1. Load data
        raw_df = pd.read_csv(dataset_path)
        print(f"[1/8] Loaded {len(raw_df)} raw records with {raw_df.shape[1]} columns.")

        # 2. Clean data
        cleaned_df = self.cleaner.clean_dataset(raw_df)
        print(f"[2/8] Cleaned dataset. Duplicate count: {len(raw_df) - len(cleaned_df)}.")

        # 3. Select features
        X, y = self.fe.extract_features_and_target(cleaned_df, target_col="is_dropout")
        print(f"[3/8] Extracted {len(self.fe.FEATURE_COLUMNS)} core predictive features.")

        # 4. Split train/test (80/20 stratified)
        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.20, random_state=42, stratify=y
        )
        print(f"[4/8] Train samples: {len(X_train)} | Test samples: {len(X_test)}.")

        # 5-7. Train and evaluate all 5 candidate models
        results = {}
        fitted_pipelines = {}

        print("\n--- Training Candidate Classifiers ---")
        print(f"{'Algorithm':<22} | {'Accuracy':<8} | {'Precision':<9} | {'Recall':<7} | {'F1-Score':<8} | {'ROC-AUC':<7}")
        print("-" * 75)

        for name, clf in self.candidates.items():
            pipeline = Pipeline([
                ("scaler", StandardScaler()),
                ("classifier", clf)
            ])
            pipeline.fit(X_train, y_train)
            fitted_pipelines[name] = pipeline

            y_pred = pipeline.predict(X_test)
            y_prob = pipeline.predict_proba(X_test) if hasattr(pipeline, "predict_proba") else None

            metrics = ModelEvaluator.compute_metrics(y_test.values, y_pred, y_prob)
            results[name] = metrics

            auc_str = f"{metrics['roc_auc']:.4f}" if metrics['roc_auc'] is not None else "N/A"
            print(f"{name:<22} | {metrics['accuracy']:<8.4f} | {metrics['precision']:<9.4f} | {metrics['recall']:<7.4f} | {metrics['f1_score']:<8.4f} | {auc_str:<7}")

        # 8. Select optimal model based on F1-Score (balance of Precision and Recall for imbalanced early warning)
        best_name = max(results, key=lambda k: results[k]["f1_score"])
        best_pipeline = fitted_pipelines[best_name]
        print(f"\n[7/8] Selected Best Model: {best_name} (F1-Score: {results[best_name]['f1_score']:.4f}, Accuracy: {results[best_name]['accuracy']:.4f})")

        # 9. Save selected pipeline using Joblib
        model_artifact_path = os.path.join(self.output_dir, "dropout_model.joblib")
        joblib.dump({
            "pipeline": best_pipeline,
            "algorithm": best_name,
            "feature_names": self.fe.FEATURE_COLUMNS,
            "metrics": results[best_name],
            "model_version": f"v1.0.0-{best_name.replace(' ', '')}"
        }, model_artifact_path)
        print(f"[8/8] Serialized best model artifact to: {model_artifact_path}")

        # Save all evaluation metrics to JSON
        metrics_file = os.path.join(self.eval_dir, "model_metrics.json")
        with open(metrics_file, "w") as f:
            json.dump({
                "selected_model": best_name,
                "model_version": f"v1.0.0-{best_name.replace(' ', '')}",
                "metrics_by_algorithm": results
            }, f, indent=2)
        print(f"Saved evaluation metrics report to: {metrics_file}")

        return {
            "selected_model": best_name,
            "metrics": results[best_name],
            "all_results": results
        }


if __name__ == "__main__":
    trainer = DropoutModelTrainer()
    data_csv = os.path.join(ML_ROOT, "datasets", "raw", "edps_student_training_data.csv")
    trainer.train_and_evaluate(data_csv)
