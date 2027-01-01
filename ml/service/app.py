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
import re
from datetime import datetime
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


# ---------------------------------------------------------------------------
# Deterministic Excel / admission batch validation (Phase 4D)
# Uses ONLY formatting rules — never the dropout prediction model.
# ---------------------------------------------------------------------------

VALID_GENDERS = {"MALE", "FEMALE", "OTHER"}
VALID_FEE_STATUS = {"PAID", "PARTIAL", "PENDING", "OVERDUE"}

# Internal field -> acceptable column-name variants (covers Excel template headers).
FIELD_ALIASES = {
    "first_name": ["first name", "firstname", "first_name"],
    "middle_name": ["middle name", "middlename", "middle_name"],
    "last_name": ["last name", "lastname", "last_name"],
    "date_of_birth": ["date of birth", "date_of_birth", "dob", "date_of_birth"],
    "gender": ["gender"],
    "contact_number": ["contact number", "contact_number", "phone", "phone_number"],
    "email": ["email"],
    "address": ["address"],
    "department": ["department code", "department", "department_id", "department_code"],
    "course": ["course name", "course", "course_id", "course_name"],
    "division": ["division", "division_id", "division_name", "class"],
    "admission_year": ["admission year", "admission_year", "admissionyear"],
    "roll_number": ["roll number", "roll_number", "rollno", "roll number "],
    "tenth_percentage": ["10th percentage", "10th percentage", "tenth_percentage", "tenth percentage"],
    "twelfth_percentage": ["12th percentage", "12th percentage", "twelfth_percentage", "twelfth percentage"],
    "father_education": ["father education", "father_education"],
    "mother_education": ["mother education", "mother_education"],
    "father_occupation": ["father occupation", "father_occupation"],
    "mother_occupation": ["mother occupation", "mother_occupation"],
    "family_annual_income": ["family annual income", "family_annual_income", "family_income"],
    "distance_from_college_km": ["distance from college (km)", "distance_from_college_km", "distance_from_college"],
    "fee_status": ["fee status", "fee_status"],
    "extracurricular_participation": ["extracurricular participation", "extracurricular_participation"],
}

MANDATORY_FIELDS = [
    "first_name", "last_name", "gender", "roll_number", "admission_year",
    "department", "course", "division", "tenth_percentage", "twelfth_percentage",
    "family_annual_income", "distance_from_college_km", "father_education", "mother_education"
]

NUMERIC_FIELDS = [
    "tenth_percentage", "twelfth_percentage", "family_annual_income", "distance_from_college_km"
]

PERCENTAGE_FIELDS = {"tenth_percentage", "twelfth_percentage"}


class FieldErrorItem(BaseModel):
    row_number: int
    column_name: str
    error_description: str
    suggested_correction: Optional[str] = None
    cell_value: Optional[str] = None


class BatchValidationRequest(BaseModel):
    records: List[Dict[str, Any]]


class BatchValidationResponse(BaseModel):
    total_records: int
    valid_records: int
    invalid_records: int
    errors: List[FieldErrorItem] = []


def _normalize_key(key: str) -> str:
    return re.sub(r"[^a-z0-9]", "", str(key).lower())


def _build_alias_map() -> Dict[str, str]:
    amap: Dict[str, str] = {}
    for field, aliases in FIELD_ALIASES.items():
        amap[_normalize_key(field)] = field
        for alias in aliases:
            amap[_normalize_key(alias)] = field
    return amap


_ALIAS_MAP = _build_alias_map()


def _get_value(record: Dict[str, Any], field: str):
    """Return the cell value for a field using any matching column alias."""
    for key, value in record.items():
        if _ALIAS_MAP.get(_normalize_key(key)) == field:
            return value
    return None


def _is_blank(value) -> bool:
    if value is None:
        return True
    if isinstance(value, str) and value.strip() == "":
        return True
    return False


def _parse_date(value) -> Optional[datetime]:
    if _is_blank(value):
        return None
    if isinstance(value, datetime):
        return value
    text = str(value).strip()
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y", "%Y/%m/%d"):
        try:
            return datetime.strptime(text, fmt)
        except ValueError:
            continue
    return None


def _parse_number(value):
    if _is_blank(value):
        return None
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        return float(value)
    text = str(value).strip()
    try:
        return float(text)
    except ValueError:
        return None


def _validate_batch(records: List[Dict[str, Any]]) -> BatchValidationResponse:
    errors: List[FieldErrorItem] = []
    seen_rolls: Dict[str, int] = {}  # roll -> first row
    seen_students: Dict[str, int] = {}  # roll+name -> first row

    for idx, record in enumerate(records):
        row_number = idx + 2  # header is row 1, data starts row 2

        # --- Mandatory fields ---
        for field in MANDATORY_FIELDS:
            val = _get_value(record, field)
            if _is_blank(val):
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name=field,
                    error_description=f"Mandatory field '{field}' is empty.",
                    suggested_correction=f"Provide a value for {field}.",
                    cell_value=str(val) if val is not None else ""
                ))

        # --- Gender ---
        gender_val = _get_value(record, "gender")
        if not _is_blank(gender_val):
            if str(gender_val).strip().upper() not in VALID_GENDERS:
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name="gender",
                    error_description=f"Invalid gender value '{gender_val}'.",
                    suggested_correction="Use one of: MALE, FEMALE, OTHER.",
                    cell_value=str(gender_val)
                ))

        # --- Date of birth ---
        dob_val = _get_value(record, "date_of_birth")
        if not _is_blank(dob_val):
            if _parse_date(dob_val) is None:
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name="date_of_birth",
                    error_description=f"Invalid date format '{dob_val}'.",
                    suggested_correction="Use YYYY-MM-DD (e.g. 2004-06-15).",
                    cell_value=str(dob_val)
                ))

        # --- Numeric fields ---
        for field in NUMERIC_FIELDS:
            val = _get_value(record, field)
            if not _is_blank(val):
                num = _parse_number(val)
                if num is None:
                    errors.append(FieldErrorItem(
                        row_number=row_number,
                        column_name=field,
                        error_description=f"Invalid numeric value '{val}'.",
                        suggested_correction="Enter a valid number.",
                        cell_value=str(val)
                    ))
                elif field in PERCENTAGE_FIELDS and (num < 0 or num > 100):
                    errors.append(FieldErrorItem(
                        row_number=row_number,
                        column_name=field,
                        error_description=f"{field} must be between 0 and 100, got {num}.",
                        suggested_correction="Enter a percentage between 0 and 100.",
                        cell_value=str(val)
                    ))
                elif field not in PERCENTAGE_FIELDS and num < 0:
                    errors.append(FieldErrorItem(
                        row_number=row_number,
                        column_name=field,
                        error_description=f"{field} cannot be negative, got {num}.",
                        suggested_correction="Enter a non-negative value.",
                        cell_value=str(val)
                    ))

        # --- Fee status ---
        fee_val = _get_value(record, "fee_status")
        if not _is_blank(fee_val):
            if str(fee_val).strip().upper() not in VALID_FEE_STATUS:
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name="fee_status",
                    error_description=f"Invalid fee status '{fee_val}'.",
                    suggested_correction="Use one of: PAID, PARTIAL, PENDING, OVERDUE.",
                    cell_value=str(fee_val)
                ))

        # --- Duplicate roll number within batch ---
        roll_val = _get_value(record, "roll_number")
        roll_key = str(roll_val).strip() if not _is_blank(roll_val) else None
        if roll_key:
            if roll_key in seen_rolls:
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name="roll_number",
                    error_description=f"Duplicate roll number '{roll_key}' (first seen in row {seen_rolls[roll_key]}).",
                    suggested_correction="Assign a unique roll number.",
                    cell_value=roll_key
                ))
            else:
                seen_rolls[roll_key] = row_number

        # --- Duplicate student record (roll + full name) within batch ---
        first = str(_get_value(record, "first_name") or "").strip()
        last = str(_get_value(record, "last_name") or "").strip()
        if roll_key and (first or last):
            stu_key = roll_key.lower() + "|" + first.lower() + "|" + last.lower()
            if stu_key in seen_students:
                errors.append(FieldErrorItem(
                    row_number=row_number,
                    column_name="roll_number",
                    error_description=f"Duplicate student record '{first} {last}' (roll {roll_key}) already in row {seen_students[stu_key]}.",
                    suggested_correction="Remove the duplicate row or correct the roll number/name.",
                    cell_value=roll_key
                ))
            else:
                seen_students[stu_key] = row_number

    invalid_rows = set(e.row_number for e in errors)
    valid_records = len(records) - len(invalid_rows)

    return BatchValidationResponse(
        total_records=len(records),
        valid_records=max(valid_records, 0),
        invalid_records=len(invalid_rows),
        errors=errors
    )


@app.post("/validate-batch", response_model=BatchValidationResponse)
def validate_batch(request: BatchValidationRequest):
    try:
        return _validate_batch(request.records)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)
