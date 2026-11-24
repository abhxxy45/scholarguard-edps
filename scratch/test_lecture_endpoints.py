import requests
import sys

BASE_URL = "http://localhost:8081/api"

def faculty_login():
    resp = requests.post(f"{BASE_URL}/auth/login", json={"usernameOrEmail": "f001", "password": "Faculty@123"})
    assert resp.status_code == 200, f"Faculty login failed: {resp.text}"
    token = resp.json().get("token") or resp.json().get("accessToken")
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

def admin_login():
    resp = requests.post(f"{BASE_URL}/auth/login", json={"usernameOrEmail": "admin", "password": "Admin@123"})
    assert resp.status_code == 200, f"Admin login failed: {resp.text}"
    token = resp.json().get("token") or resp.json().get("accessToken")
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

def test_lecture_features():
    f_headers = faculty_login()
    print("[PASS] Faculty logged in successfully")

    # 1. My subjects
    my_sub_resp = requests.get(f"{BASE_URL}/attendance/faculty/my-subjects", headers=f_headers)
    assert my_sub_resp.status_code == 200, f"Failed my-subjects: {my_sub_resp.text}"
    my_subs = my_sub_resp.json()
    assert len(my_subs) > 0, "No teaching subjects found"
    first = my_subs[0]
    print(f"[PASS] Retrieved teaching subjects: count={len(my_subs)}, first={first.get('subjectName')}")
    assert "nextLectureNumber" in first, "nextLectureNumber missing from my-subjects"
    assert "todayAttendanceStatus" in first, "todayAttendanceStatus missing from my-subjects"
    print(f"[PASS] Subject metadata: nextLectureNumber={first.get('nextLectureNumber')}, todayStatus={first.get('todayAttendanceStatus')}")

    sub_id = first.get("subjectId")
    div_id = first.get("divisionId")
    course_id = first.get("courseId")
    sem_id = first.get("semesterId")

    # 2. Query next lecture number
    next_num_resp = requests.get(f"{BASE_URL}/attendance/faculty/next-lecture-number?subjectId={sub_id}&divisionId={div_id}", headers=f_headers)
    assert next_num_resp.status_code == 200, f"Failed next-lecture-number: {next_num_resp.text}"
    next_num_data = next_num_resp.json()
    assert "nextLectureNumber" in next_num_data, "nextLectureNumber missing"
    print(f"[PASS] Next lecture number endpoint returned: {next_num_data.get('nextLectureNumber')}")

    # 3. Start live lecture session with lectureNumber and room
    start_payload = {
        "courseId": course_id,
        "divisionId": div_id,
        "semesterId": sem_id,
        "subjectId": sub_id,
        "lectureNumber": 7,
        "room": "Room 302 - Computer Lab",
        "sessionSlot": "Lecture 2 (10:15 - 11:15 AM)",
        "attendanceMethod": "LIVE_CLASSROOM",
        "durationMinutes": 20
    }
    start_resp = requests.post(f"{BASE_URL}/attendance/sessions/live", json=start_payload, headers=f_headers)
    assert start_resp.status_code == 201, f"Failed to start live session: {start_resp.text}"
    session_data = start_resp.json()
    session_id = session_data.get("id")
    assert session_data.get("lectureNumber") == 7, f"lectureNumber mismatch: {session_data.get('lectureNumber')}"
    assert session_data.get("room") == "Room 302 - Computer Lab", f"room mismatch: {session_data.get('room')}"
    print(f"[PASS] Started lecture session id={session_id}, lectureNumber={session_data.get('lectureNumber')}, room='{session_data.get('room')}'")

    # 4. Bulk mark ALL PRESENT
    bulk_resp = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/bulk-mark", json={"status": "PRESENT"}, headers=f_headers)
    assert bulk_resp.status_code == 200, f"Failed bulk mark: {bulk_resp.text}"
    bulk_data = bulk_resp.json()
    assert bulk_data.get("presentCount") == bulk_data.get("totalStudents"), f"Bulk mark mismatch: {bulk_data}"
    assert bulk_data.get("attendancePercentage") == 100.0, f"Expected 100%, got {bulk_data.get('attendancePercentage')}"
    print(f"[PASS] Bulk Mark All Present verified: present={bulk_data.get('presentCount')}/{bulk_data.get('totalStudents')}, pct={bulk_data.get('attendancePercentage')}%")

    # 5. Bulk mark ALL ABSENT
    bulk_abs_resp = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/bulk-mark", json={"status": "ABSENT"}, headers=f_headers)
    assert bulk_abs_resp.status_code == 200, f"Failed bulk absent: {bulk_abs_resp.text}"
    bulk_abs_data = bulk_abs_resp.json()
    assert bulk_abs_data.get("absentCount") == bulk_abs_data.get("totalStudents"), f"Bulk absent mismatch: {bulk_abs_data}"
    print(f"[PASS] Bulk Mark All Absent verified: absent={bulk_abs_data.get('absentCount')}/{bulk_abs_data.get('totalStudents')}")

    # 6. Save batch updates
    students = bulk_abs_data.get("students", [])
    if len(students) >= 2:
        updates = [
            {"studentId": str(students[0]["studentId"]), "status": "PRESENT"},
            {"studentId": str(students[1]["studentId"]), "status": "PRESENT"}
        ]
        save_resp = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/save", json=updates, headers=f_headers)
        assert save_resp.status_code == 200, f"Failed save batch: {save_resp.text}"
        saved_data = save_resp.json()
        assert saved_data.get("presentCount") == 2, f"Expected 2 present, got {saved_data.get('presentCount')}"
        print(f"[PASS] Save Batch verified: 2 present marked, total present={saved_data.get('presentCount')}")

    # 7. Faculty history
    hist_resp = requests.get(f"{BASE_URL}/attendance/faculty/history?subjectId={sub_id}", headers=f_headers)
    assert hist_resp.status_code == 200, f"Failed faculty history: {hist_resp.text}"
    hist_data = hist_resp.json()
    assert len(hist_data) > 0, "No sessions found in faculty history"
    print(f"[PASS] Faculty history query verified: sessions={len(hist_data)}, latest lectureNumber={hist_data[0].get('lectureNumber')}")

    # 8. Admin view-only governance: Admin mutation attempt MUST return 403 Forbidden!
    admin_headers = admin_login()
    admin_mutate_resp = requests.post(f"{BASE_URL}/attendance/sessions/live/{session_id}/bulk-mark", json={"status": "PRESENT"}, headers=admin_headers)
    assert admin_mutate_resp.status_code == 403, f"Admin mutation should be 403, got {admin_mutate_resp.status_code}"
    print(f"[PASS] Admin mutation blocked with HTTP 403 Forbidden as strictly required by Section 27")

    # 9. Admin view allowed
    admin_view_resp = requests.get(f"{BASE_URL}/attendance/sessions/live/{session_id}", headers=admin_headers)
    assert admin_view_resp.status_code == 200, f"Admin view should be 200, got {admin_view_resp.status_code}"
    print(f"[PASS] Admin view-only access confirmed (HTTP 200 OK)")

    print("\nALL BACKEND LECTURE-BASED ATTENDANCE TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_lecture_features()
