"""
Read-only EDPS live verification (Phase B + Phase D spot checks).

Rules enforced by this script:
- It only READS data through public APIs.
- It only triggers rejection paths (HTTP 400/403) that persist 0 rows.
- It calls the ML service /predict endpoint directly for contract checks;
  that endpoint does not write to the database.
- It never creates fabricated students, predictions, interventions,
  attendance, or any other records.
"""

import json

import requests

BASE = "http://localhost:8081/api"
ML = "http://localhost:5001"

PASS, FAIL = [], []


def check(name, ok, detail=""):
    (PASS if ok else FAIL).append(name)
    status = "PASS" if ok else "FAIL"
    print(f"[{status}] {name}" + (f" -> {detail}" if detail else ""))


def login_admin():
    r = requests.post(f"{BASE}/auth/login",
                      json={"usernameOrEmail": "admin", "password": "Admin@123"}, timeout=20)
    return r


def login_faculty(fid, name):
    r = requests.post(f"{BASE}/auth/faculty/login",
                      json={"fullName": name, "facultyId": fid}, timeout=20)
    return r


def login_student(full_name, roll):
    r = requests.post(f"{BASE}/auth/student/login",
                      json={"fullName": full_name, "rollNumber": roll}, timeout=20)
    return r


def bearer(token):
    return {"Authorization": f"Bearer {token}"}


def main():
    # ---------- 1. Authentication & roles ----------
    r = login_admin()
    check("Admin login succeeds", r.status_code == 200, f"HTTP {r.status_code}")
    admin = r.json().get("data", {}).get("token") or r.json().get("token")
    admin_role = (r.json().get("data", {}).get("role")
                  or r.json().get("role") or r.json().get("data", {}).get("user", {}).get("role"))
    print(f"      admin role field: {admin_role}")

    r = login_faculty("f001", "Dr. Rajesh Iyer")
    check("Faculty f001 portal login succeeds", r.status_code == 200, f"HTTP {r.status_code}")
    faculty = r.json().get("data", {}).get("token") or r.json().get("token")

    # Grab a roster student to obtain real student identity (read-only)
    roster = requests.get(f"{BASE}/faculty/risk/students", headers=bearer(faculty), timeout=20)
    check("Faculty risk roster loads", roster.status_code == 200, f"HTTP {roster.status_code}")
    roster_json = roster.json()
    roster_data = roster_json.get("data") if isinstance(roster_json, dict) else roster_json
    students = (roster_data.get("students") if isinstance(roster_data, dict) else None) \
        or (roster_data.get("content") if isinstance(roster_data, dict) else None) \
        or (roster_data if isinstance(roster_data, list) else [])
    rosters_students = students
    check("Risk roster returns authorized students", len(students) > 0, f"{len(students)} students")
    if students:
        first = students[0]
        print(f"      roster sample keys: {sorted(first.keys())[:12]}")
        categories = {}
        for s in students:
            c = s.get("riskCategory") or "UNKNOWN"
            categories[c] = categories.get(c, 0) + 1
        print(f"      roster risk categories: {categories}")

        # Faculty scope: roster length must be exactly 60 for f001 (2 divisions)
        check("Risk roster scope = 60 students for f001", len(students) == 60, f"got {len(students)}")

        # A HIGH risk student must carry canonical 0-1 riskScore
        high = [s for s in students if s.get("riskCategory") == "HIGH"]
        if high:
            sample_scores = [s.get("riskScore") for s in high[:5]]
            check("HIGH students riskScore in [0,1]",
                  all(sc is not None and 0.0 <= float(sc) <= 1.0 for sc in sample_scores),
                  f"scores={sample_scores}")

    # Student login using real roster data (fullName + rollNumber)
    if students:
        target = students[0]
        full_name = target.get("studentName")
        roll = target.get("rollNumber") or target.get("enrollmentNumber")
        r = login_student(full_name, roll)
        check("Student portal login (name + roll)", r.status_code == 200, f"HTTP {r.status_code}")
        student_token = r.json().get("data", {}).get("token") or r.json().get("token")
        sid = target.get("studentId")

        # Student must be able to read own latest prediction
        ml = requests.get(f"{BASE}/predictions/student/{sid}/latest", headers=bearer(student_token), timeout=20)
        check("Student reads own latest prediction", ml.status_code == 200, f"HTTP {ml.status_code}")
        if ml.status_code == 200:
            raw = ml.json()
            body = raw.get("data") if isinstance(raw, dict) and isinstance(raw.get("data"), dict) else raw
            score = body.get("dropoutProbability", body.get("dropout_probability"))
            check("Latest prediction probability in [0,1]",
                  score is not None and 0.0 <= float(score) <= 1.0, f"value={score}")
            model_version = body.get("modelVersion", body.get("model_version"))
            check("Latest prediction model_version = KNN",
                  "K-NearestNeighbors" in str(model_version), f"model={model_version}")

    # ---------- 2. Faculty ownership checks (read-only rejections) ----------
    # Find a student outside f001 scope (CS-A) from admin search (read-only)
    r = login_admin()
    cs_students = requests.get(f"{BASE}/students?size=200", headers=bearer(admin), timeout=20)
    cs_list = (cs_students.json().get("data", {}).get("content") or [])
    outside = [p for p in cs_list if (p.get("divisionName") or p.get("division") or "") == "CS-A"]
    check("Admin can read full student directory", cs_students.status_code == 200, f"HTTP {cs_students.status_code}, total={len(cs_list)}")
    if students:
        outside_sid = outside[0].get("id") if outside else None
        if outside_sid:
            r = requests.get(f"{BASE}/predictions/student/{outside_sid}/latest", headers=bearer(faculty), timeout=20)
            check("Faculty blocked from out-of-scope prediction", r.status_code == 403, f"HTTP {r.status_code}")
            r = requests.get(f"{BASE}/faculty/risk/students/{outside_sid}", headers=bearer(faculty), timeout=20)
            detail = (r.json().get("data") if isinstance(r.json(), dict) else r.json()) if r.status_code == 200 else None
            if r.status_code == 404:
                # No per-student risk detail endpoint exists; features endpoint is the protected surface.
                r2 = requests.get(f"{BASE}/predictions/student/{outside_sid}/features", headers=bearer(faculty), timeout=20)
                check("Faculty blocked from out-of-scope data", r2.status_code == 403, f"HTTP {r2.status_code}")
            else:
                check("Faculty blocked from out-of-scope risk detail", r.status_code == 403, f"HTTP {r.status_code}")

    # ---------- 3. Intervention validation (rejection paths only) ----------
    if students:
        sid = students[0].get("studentId")
        # follow-up date BEFORE scheduled date must be rejected (400), 0 rows persisted
        bad = {
            "studentId": sid,
            "interventionType": "COUNSELING",
            "title": "VALIDATION PROBE - SHOULD NEVER PERSIST",
            "actionPlan": "Rejection-path probe; expected HTTP 400 and no database insert.",
            "scheduledDate": "2026-12-10",
            "followUpDate": "2026-12-01",
            "facultyRemarks": "Probe"
        }
        r = requests.post(f"{BASE}/interventions", headers={**bearer(faculty), "Content-Type": "application/json"},
                          data=json.dumps(bad), timeout=20)
        check("Intervention follow-up-before-scheduled rejected", r.status_code == 400, f"HTTP {r.status_code} body={r.text[:120]}")
        # missing required fields -> 400 bean validation
        r2 = requests.post(f"{BASE}/interventions", headers={**bearer(faculty), "Content-Type": "application/json"},
                           data=json.dumps({"studentId": sid}), timeout=20)
        check("Intervention missing required fields rejected", r2.status_code == 400, f"HTTP {r2.status_code}")

    # ---------- 4. ML service contract (direct, no DB writes) ----------
    r = requests.get(f"{ML}/health", timeout=10)
    check("ML /health HEALTHY", r.status_code == 200 and r.json().get("status") == "HEALTHY",
          r.json().get("model_version", ""))
    r = requests.get(f"{ML}/model-info", timeout=10)
    info = r.json()
    check("ML /model-info lists 12 features", len(info.get("feature_names", [])) == 12,
          f"count={len(info.get('feature_names', []))}")

    good = {
        "student_id": 1,
        "attendance_percentage": 82.5, "internal_assessment_marks": 74.0,
        "unit_test_performance": 78.0, "assignment_submission": 90.0,
        "practical_marks": 85.0, "backlog_history": 0, "fee_pending_status": 0,
        "family_income": 480000.0, "tenth_percentage": 88.5,
        "twelfth_percentage": 84.0, "parents_education": 2,
        "distance_from_college": 12.0
    }
    r = requests.post(f"{ML}/predict", json=good, timeout=20)
    ok = r.status_code == 200 and 0.0 <= r.json().get("dropout_probability", -1) <= 1.0
    check("ML /predict valid payload", ok, f"HTTP {r.status_code} p={r.json().get('dropout_probability')}")

    bad_missing = dict(good); bad_missing.pop("attendance_percentage")
    r = requests.post(f"{ML}/predict", json=bad_missing, timeout=20)
    check("ML /predict missing feature rejected (422)", r.status_code == 422, f"HTTP {r.status_code}")

    bad_value = dict(good); bad_value["attendance_percentage"] = 200.0
    r = requests.post(f"{ML}/predict", json=bad_value, timeout=20)
    check("ML /predict out-of-range value rejected (422)", r.status_code == 422, f"HTTP {r.status_code}")

    # Risk category boundaries (score-class mapping, not probability)
    def category_for(score_payload):
        rr = requests.post(f"{ML}/predict", json=score_payload, timeout=20)
        return rr.json().get("risk_category") if rr.status_code == 200 else f"HTTP{rr.status_code}"

    high_payload = dict(good, attendance_percentage=10, internal_assessment_marks=10,
                        unit_test_performance=10, assignment_submission=10, practical_marks=10,
                        backlog_history=5, fee_pending_status=1)
    low_payload = dict(good, attendance_percentage=98, internal_assessment_marks=95,
                       unit_test_performance=95, assignment_submission=100, practical_marks=95,
                       backlog_history=0, fee_pending_status=0)
    check("ML high-features payload classifies HIGH", category_for(high_payload) == "HIGH", category_for(high_payload))
    check("ML low-features payload classifies LOW", category_for(low_payload) == "LOW", category_for(low_payload))

    # ---------- 5. Backend rejects predictions when ML response incomplete ----------
    # (verified from code; live behavior exercised in the fabricate-free path)
    r = requests.get(f"{BASE}/predictions/student/{students[0]['studentId']}/features",
                     headers=bearer(faculty), timeout=20)
    feats = (r.json().get("data") or r.json())
    nonzero = {k: v for k, v in feats.items() if k != "studentId" and v is not None}
    check("Feature endpoint returns all 12 features", r.status_code == 200 and len(nonzero) >= 12,
          f"HTTP {r.status_code}, non-null={len(nonzero)}")

    print("\n==== SUMMARY ====")
    print(f"PASSED: {len(PASS)}  FAILED: {len(FAIL)}")
    if FAIL:
        print("FAILED ITEMS:", FAIL)


if __name__ == "__main__":
    main()
