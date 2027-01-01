from fastapi.testclient import TestClient
from app import app

client = TestClient(app)


def test_validate_batch_all_valid():
    records = [{
        "First Name": "John", "Last Name": "Doe", "Gender": "MALE",
        "Roll Number": "CS-A-01", "Admission Year": "2026-27",
        "Department Code": "CS", "Course Name": "B.Tech CSE", "Division": "A",
        "10th Percentage": "85.5", "12th Percentage": "78.0",
        "Father Education": "Bachelors", "Mother Education": "High School",
        "Family Annual Income": "500000", "Distance from College (km)": "10"
    }]
    resp = client.post("/validate-batch", json={"records": records})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_records"] == 1
    assert data["valid_records"] == 1
    assert data["invalid_records"] == 0


def test_validate_batch_missing_mandatory_and_duplicate():
    records = [
        {"Last Name": "Doe", "Gender": "MALE", "Roll Number": "CS-A-01", "Admission Year": "2026-27"},
        {"First Name": "Jane", "Last Name": "Doe", "Gender": "FEMALE", "Roll Number": "CS-A-01", "Admission Year": "2026-27"},
    ]
    resp = client.post("/validate-batch", json={"records": records})
    assert resp.status_code == 200
    data = resp.json()
    assert data["invalid_records"] == 2
    codes = {e["column_name"] for e in data["errors"]}
    assert "first_name" in codes
    assert "roll_number" in codes  # duplicate across the two rows


def test_validate_batch_invalid_gender_and_range():
    records = [{
        "First Name": "John", "Last Name": "Doe", "Gender": "INVALID",
        "Roll Number": "CS-A-01", "Admission Year": "2026-27",
        "Department Code": "CS", "Course Name": "B.Tech CSE", "Division": "A",
        "10th Percentage": "110", "12th Percentage": "78.0",
        "Father Education": "Bachelors", "Mother Education": "High School",
        "Family Annual Income": "500000", "Distance from College (km)": "10"
    }]
    resp = client.post("/validate-batch", json={"records": records})
    data = resp.json()
    assert data["invalid_records"] == 1
    cols = {e["column_name"] for e in data["errors"]}
    assert "gender" in cols
    assert "tenth_percentage" in cols
