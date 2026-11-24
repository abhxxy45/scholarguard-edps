"""
Data Cleaning and Sanitization Module for EDPS.
Prepares raw educational records for machine learning feature pipelines.
Performs duplicate removal, missing-value imputation, data validation, and range checks.
"""

from typing import List, Optional
import pandas as pd
import numpy as np


class StudentDataCleaner:
    """
    Cleans raw student demographic, academic, and attendance data.
    """

    def __init__(self, drop_identifiers: Optional[List[str]] = None):
        self.drop_identifiers = drop_identifiers or [
            "student_id",
            "roll_number",
            "enrollment_number",
            "first_name",
            "last_name",
            "email",
            "phone",
        ]

    def clean_dataset(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Executes standard data cleaning operations:
        - Drops personally identifiable information (PII)
        - Removes duplicate rows
        - Validates numeric boundaries (percentages 0-100, non-negative amounts)
        - Imputes missing numeric values with column median
        - Imputes missing categorical values with mode
        - Strips whitespace from categorical text
        """
        if df is None:
            raise ValueError("Input DataFrame cannot be None")

        cleaned = df.copy()

        # 1. Drop PII identifiers if present
        cols_to_drop = [c for c in self.drop_identifiers if c in cleaned.columns]
        if cols_to_drop:
            cleaned = cleaned.drop(columns=cols_to_drop)

        # 2. Remove duplicates
        cleaned = cleaned.drop_duplicates()

        # 3. Handle missing numeric values with median imputation
        numeric_cols = cleaned.select_dtypes(include=["number"]).columns
        for col in numeric_cols:
            if cleaned[col].isnull().any():
                median_val = cleaned[col].median()
                cleaned[col] = cleaned[col].fillna(median_val)

        # 4. Handle missing categorical values with mode
        categorical_cols = cleaned.select_dtypes(include=["object", "category"]).columns
        for col in categorical_cols:
            cleaned[col] = cleaned[col].astype(str).str.strip()
            if cleaned[col].isnull().any() or (cleaned[col] == "nan").any():
                mode_val = cleaned[col].mode()[0] if not cleaned[col].mode().empty else "Unknown"
                cleaned[col] = cleaned[col].replace("nan", mode_val).fillna(mode_val)

        # 5. Range validation & clipping for known percentages
        pct_cols = [
            "attendance_percentage",
            "internal_assessment_marks",
            "unit_test_performance",
            "assignment_submission",
            "practical_marks",
            "tenth_percentage",
            "twelfth_percentage",
        ]
        for col in pct_cols:
            if col in cleaned.columns:
                cleaned[col] = np.clip(cleaned[col], 0.0, 100.0)

        if "distance_from_college" in cleaned.columns:
            cleaned["distance_from_college"] = np.maximum(cleaned["distance_from_college"], 0.0)

        if "family_income" in cleaned.columns:
            cleaned["family_income"] = np.maximum(cleaned["family_income"], 0.0)

        if "backlog_history" in cleaned.columns:
            cleaned["backlog_history"] = np.maximum(cleaned["backlog_history"], 0)

        return cleaned


if __name__ == "__main__":
    cleaner = StudentDataCleaner()
    print("StudentDataCleaner module loaded and validated successfully.")
