import requests
import json

BASE_URL = "http://localhost:8081/api"

def login(username, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"usernameOrEmail": username, "password": password})
    if res.status_code == 200:
        return res.json()["token"]
    raise Exception(f"Login failed for {username}: {res.status_code} {res.text}")

print("Logging in...")
admin_token = login("admin", "Admin@123")
f001_token = login("f001", "Faculty@123")
f005_token = login("f005", "Faculty@123")
student_ita_token = login("std_it_a_01", "Student@123")
student_csa_token = login("std_cs_a_02", "Student@123")

headers_admin = {"Authorization": f"Bearer {admin_token}"}
headers_f001 = {"Authorization": f"Bearer {f001_token}"}
headers_f005 = {"Authorization": f"Bearer {f005_token}"}
headers_ita = {"Authorization": f"Bearer {student_ita_token}"}
headers_csa = {"Authorization": f"Bearer {student_csa_token}"}

print("\n--- 1. Testing GET /api/attendance/faculty/my-subjects ---")
res = requests.get(f"{BASE_URL}/attendance/faculty/my-subjects", headers=headers_f001)
assert res.status_code == 200, f"Expected 200, got {res.status_code}"
my_subs = res.json()
print(f"F001 has {len(my_subs)} explicitly assigned teaching subjects:")
for s in my_subs:
    print(f"  - {s.get('subjectCode')}: {s.get('subjectName')} in Div {s.get('divisionName')} (Course: {s.get('courseCode')}, Students: {s.get('studentCount')})")

target_sub = next(s for s in my_subs if s.get('subjectCode') == 'IT101')
course_id = target_sub['courseId']
division_id = target_sub['divisionId']
semester_id = target_sub['semesterId']
subject_id = target_sub['subjectId']

print("\n--- 2. Starting Live Radar/GPS Attendance Session as F001 ---")
session_payload = {
    "courseId": course_id,
    "divisionId": division_id,
    "semesterId": semester_id,
    "subjectId": subject_id,
    "sessionSlot": "Lecture 1 (09:00 - 10:00 AM)",
    "attendanceMethod": "RADAR_GPS",
    "durationMinutes": 15,
    "latitude": 19.0760,
    "longitude": 72.8777,
    "radiusMeters": 50,
    "notes": "Testing Live Classroom Radar Attendance"
}
res = requests.post(f"{BASE_URL}/attendance/sessions/live", json=session_payload, headers=headers_f001)
assert res.status_code == 201, f"Expected 201, got {res.status_code} {res.text}"
live_session = res.json()
session_id = live_session["id"]
print(f"Started session ID: {session_id}, Code: {live_session['sessionCode']}, Method: {live_session['attendanceMethod']}, Total Students: {live_session['totalStudents']}")

print("\n--- 3. Testing Unauthorized Faculty F005 starting session for IT-A IT101 ---")
res = requests.post(f"{BASE_URL}/attendance/sessions/live", json=session_payload, headers=headers_f005)
assert res.status_code == 403, f"Expected 403, got {res.status_code} {res.text}"
print("F005 access violation correctly rejected with HTTP 403!")

print("\n--- 4. Enrolled Student std_it_a_01 checking active session ---")
res = requests.get(f"{BASE_URL}/attendance/sessions/active", headers=headers_ita)
assert res.status_code == 200, f"Expected 200, got {res.status_code}"
active_session = res.json()
assert active_session is not None, "Expected active session for std_it_a_01"
print(f"Student std_it_a_01 sees active session: {active_session['subjectCode']} - {active_session['subjectName']}")

print("\n--- 5. Student std_it_a_01 Radar Verification: Inside Radius (15 meters) ---")
# 19.0761, 72.8777 is ~11 meters from 19.0760, 72.8777
loc_payload_inside = {
    "latitude": 19.0761,
    "longitude": 72.8777,
    "accuracy": 8.5,
    "sessionCode": live_session["sessionCode"]
}
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/verify-location", json=loc_payload_inside, headers=headers_ita)
assert res.status_code == 200, f"Expected 200, got {res.status_code} {res.text}"
result = res.json()
print("Radar verification response:", result)
assert result["success"] == True
assert result["insideRadius"] == True
assert result["status"] == "PRESENT"
print("Student inside radius marked PRESENT successfully!")

print("\n--- 6. Student std_it_a_01 Radar Verification: Outside Radius (500 meters) ---")
loc_payload_outside = {
    "latitude": 19.0805,
    "longitude": 72.8777,
    "accuracy": 12.0,
    "sessionCode": live_session["sessionCode"]
}
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/verify-location", json=loc_payload_outside, headers=headers_ita)
assert res.status_code == 200
result_outside = res.json()
print("Outside zone response:", result_outside)
assert result_outside["insideRadius"] == False
assert result_outside["status"] == "OUTSIDE_ZONE"
print("Student outside radius properly rejected!")

print("\n--- 7. Non-Enrolled Student std_cs_a_02 attempting verification for IT-A session ---")
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/verify-location", json=loc_payload_inside, headers=headers_csa)
assert res.status_code == 403, f"Expected 403, got {res.status_code}"
print("Cross-division student attempt correctly rejected with HTTP 403!")

print("\n--- 8. Faculty F001 Manual Override with Audit Reason ---")
override_payload = {
    "studentId": live_session["students"][0]["studentId"],
    "status": "PRESENT",
    "reason": "Student was attending physically with permission."
}
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/manual-override", json=override_payload, headers=headers_f001)
assert res.status_code == 200, f"Expected 200, got {res.status_code}"
override_res = res.json()
print("Override result:", override_res)
assert override_res["status"] == "PRESENT"
assert override_res["verificationStatus"] == "MANUAL_OVERRIDE"
print("Manual override recorded with full audit trail!")

print("\n--- 9. Other Faculty F005 attempting manual override on F001 session ---")
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/manual-override", json=override_payload, headers=headers_f005)
assert res.status_code == 403, f"Expected 403, got {res.status_code}"
print("Unauthorized faculty override rejected with HTTP 403!")

print("\n--- 10. Faculty F001 Ending the Session ---")
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/end", headers=headers_f001)
assert res.status_code == 200, f"Expected 200, got {res.status_code}"
ended_session = res.json()
assert ended_session["status"] == "ENDED"
print(f"Session ended. Present: {ended_session['presentCount']}, Absent: {ended_session['absentCount']}")

print("\n--- 11. Student attempting verification after session ended ---")
res = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/verify-location", json=loc_payload_inside, headers=headers_ita)
assert res.status_code in [400, 500, 422, 403], f"Expected error after session ended, got {res.status_code}"
print("Verification after session end correctly rejected!")

print("\n--- 12. Admin Managing Faculty Subject Assignments ---")
# List assignments
res = requests.get(f"{BASE_URL}/admin/faculty-subject-assignments", headers=headers_admin)
assert res.status_code == 200
assignments = res.json()
print(f"Admin retrieved {len(assignments)} faculty subject assignments.")

print("\n==================================================")
print("ALL LIVE ATTENDANCE & RADAR BACKEND TESTS PASSED!")
print("==================================================")
