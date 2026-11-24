"""
Feature Engineering and Transformation Module for EDPS.
Prepares feature matrices with standard scalers and encodings ready for scikit-learn classifiers.
"""

from typing import List, Tuple
import pandas as pd
import numpy as np
from sklearn.preprocessing import StandardScaler


class FeatureEngineer:
    """
    Standardizes and prepares the 12 core project predictive features.
    """

    FEATURE_COLUMNS = [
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
        "distance_from_college"
    ]

    def __init__(self):
        self.scaler = StandardScaler()
        self.is_fitted = False

    def extract_features_and_target(self, df: pd.DataFrame, target_col: str = "is_dropout") -> Tuple[pd.DataFrame, pd.Series]:
        """
        Extracts the 12 feature matrix and target column.
        """
        X = df[self.FEATURE_COLUMNS].copy()
        y = df[target_col].copy() if target_col in df.columns else None
        return X, y

    def fit_transform(self, X: pd.DataFrame) -> np.ndarray:
        """
        Fits standard scaler on numeric features and transforms feature matrix.
        """
        self.scaler.fit(X[self.FEATURE_COLUMNS])
        self.is_fitted = True
        return self.scaler.transform(X[self.FEATURE_COLUMNS])

    def transform(self, X: pd.DataFrame) -> np.ndarray:
        """
        Applies fitted standard scaler to unseen inference feature matrix.
        """
        if not self.is_fitted:
            raise RuntimeError("FeatureEngineer scaler must be fitted before transform")
        return self.scaler.transform(X[self.FEATURE_COLUMNS])


if __name__ == "__main__":
    fe = FeatureEngineer()
    print("FeatureEngineer loaded with 12 features:", fe.FEATURE_COLUMNS)
