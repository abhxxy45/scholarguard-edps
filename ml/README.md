# EDPS Machine Learning Subsystem

## Overview
The Machine Learning component of the **Early Dropout Prediction System (EDPS)** is responsible for analyzing historical and current student performance indicators to predict student dropout vulnerability.

## Directory Structure
- `datasets/`
  - `raw/`: Raw input spreadsheets, attendance logs, and academic records.
  - `processed/`: Normalized feature matrices prepared for training.
- `preprocessing/`
  - `data_cleaner.py`: Handles missing values, removes PII, standardizes column formats.
  - `feature_engineering.py`: Computes risk flags (attendance deficit, GPA decline trends).
- `training/`
  - `train_model.py`: Fits Scikit-Learn classification algorithms (Random Forest, Gradient Boosting).
- `evaluation/`
  - `evaluate_model.py`: Generates confusion matrices, ROC-AUC curves, F1-scores, and accuracy reports.
- `models/`: Storage for serialized `.joblib` model artifacts.
- `service/`
  - `predict_service.py`: Inference service contract that integrates with the Spring Boot backend REST layer.

## Setup Instructions

Create and activate a virtual environment:
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

## Communication with Backend
In Phase 2, the Spring Boot backend communicates with the Python prediction engine via either:
1. Direct lightweight REST bridge (FastAPI service on port 8000), or
2. Local Python process invocation passing JSON feature payloads.
