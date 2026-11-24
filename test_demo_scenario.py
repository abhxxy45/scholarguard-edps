import requests
import json
import sys

BASE_URL = "http://localhost:8081"

def login(username, password):
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"usernameOrEmail": username, "password": password})
    if resp.status_code != 200:
        raise Exception(f"Login failed for {username}: {resp.status_code} {resp.text}")
    data = resp.json()
    token = data.get("accessToken") or data.get("token")
    return token

def main():
    print("==================================================================")
    print("EDPS FINAL DEMONSTRATION DATASET & AUTHORIZATION VERIFICATION")
    print("==================================================================")

    # 1. Admin Verification
    print("\n--- 1. Testing Admin Login & Faculty Assignments Summary ---")
    admin_token = login("admin", "Admin@123")
    headers_admin = {"Authorization": f"Bearer {admin_token}"}

    summary_resp = requests.get(f"{BASE_URL}/api/admin/faculty-assignments-summary", headers=headers_admin)
    assert summary_resp.status_code == 200, f"Summary failed: {summary_resp.text}"
    summary_data = summary_resp.json()
    summary = summary_data['summary']
    divisions = summary_data['divisions']

    print(f"Total Departments: {summary['totalDepartments']} (Expected: 3)")
    print(f"Total Divisions: {summary['totalDivisions']} (Expected: 6)")
    print(f"Total Students: {summary['totalStudents']} (Expected: 180)")
    print(f"Total Faculty: {summary['totalFaculty']} (Expected: 12)")
    print(f"Total Faculty Assignments: {summary['totalAssignments']} (Expected: 24)")

    assert summary['totalDepartments'] >= 3
    assert summary['totalDivisions'] >= 6
    assert summary['totalStudents'] == 180
    assert summary['totalFaculty'] >= 12
    assert summary['totalAssignments'] == 24

    active_divs = [d for d in divisions if d['studentCount'] > 0]
    assert len(active_divs) == 6, f"Expected 6 active student divisions, got {len(active_divs)}"
    for div_stat in active_divs:
        print(f"  Division {div_stat['name']} ({div_stat.get('departmentCode', 'N/A')}): {div_stat['studentCount']} students, {div_stat['facultyCount']} faculty")
        assert div_stat['studentCount'] == 30, f"Expected 30 students in {div_stat['name']}, got {div_stat['studentCount']}"
        assert div_stat['facultyCount'] == 4, f"Expected 4 faculty in {div_stat['name']}, got {div_stat['facultyCount']}"

    # Get student IDs by division for access-control testing
    students_resp1 = requests.get(f"{BASE_URL}/api/students?size=100&page=0", headers=headers_admin)
    students_resp2 = requests.get(f"{BASE_URL}/api/students?size=100&page=1", headers=headers_admin)
    all_students = students_resp1.json()['data']['content'] + students_resp2.json()['data']['content']
    students_by_div = {}
    for s in all_students:
        div_name = s['divisionName']
        if div_name not in students_by_div:
            students_by_div[div_name] = []
        students_by_div[div_name].append(s['id'])

    print(f"\nDivision student distribution mapped: { {k: len(v) for k, v in students_by_div.items()} }")
    assert len(all_students) == 180, f"Expected 180 students, got {len(all_students)}"

    # 2. Testing Faculty F001 (Group 1: IT-A + AIML-A)
    print("\n--- 2. Testing Faculty F001 (Group 1: IT-A + AIML-A) ---")
    f001_token = login("f001", "Faculty@123")
    headers_f001 = {"Authorization": f"Bearer {f001_token}"}

    f001_dash = requests.get(f"{BASE_URL}/api/dashboard/faculty", headers=headers_f001).json()
    assigned_classes_f001 = [f"{c['departmentCode']}-{c['divisionName']}" for c in f001_dash['assignedClasses']]
    print(f"F001 Assigned Classes from Dashboard: {assigned_classes_f001}")
    assert any("IT" in c and "A" in c for c in assigned_classes_f001)
    assert any("AIML" in c and "A" in c for c in assigned_classes_f001)

    # Test student search for F001
    f001_search = requests.get(f"{BASE_URL}/api/students?size=200", headers=headers_f001).json()['data']['content']
    print(f"F001 Search Returns: {len(f001_search)} students (Expected 60: 30 IT-A + 30 AIML-A)")
    assert len(f001_search) == 60
    assert all(s['divisionName'] in ['IT-A', 'AIML-A'] for s in f001_search)

    # Test authorized access
    s_ita = students_by_div['IT-A'][0]
    s_aimla = students_by_div['AIML-A'][0]
    res_ita = requests.get(f"{BASE_URL}/api/students/{s_ita}", headers=headers_f001)
    res_aimla = requests.get(f"{BASE_URL}/api/students/{s_aimla}", headers=headers_f001)
    print(f"F001 Access IT-A student ({s_ita}): HTTP {res_ita.status_code} (Expected 200)")
    print(f"F001 Access AIML-A student ({s_aimla}): HTTP {res_aimla.status_code} (Expected 200)")
    assert res_ita.status_code == 200
    assert res_aimla.status_code == 200

    # Test unauthorized access
    s_itb = students_by_div['IT-B'][0]
    s_aimlb = students_by_div['AIML-B'][0]
    s_csa = students_by_div['CS-A'][0]
    s_csb = students_by_div['CS-B'][0]
    res_itb = requests.get(f"{BASE_URL}/api/students/{s_itb}", headers=headers_f001)
    res_aimlb = requests.get(f"{BASE_URL}/api/students/{s_aimlb}", headers=headers_f001)
    res_csa = requests.get(f"{BASE_URL}/api/students/{s_csa}", headers=headers_f001)
    res_csb = requests.get(f"{BASE_URL}/api/students/{s_csb}", headers=headers_f001)
    print(f"F001 Access IT-B student ({s_itb}): HTTP {res_itb.status_code} (Expected 403 Forbidden)")
    print(f"F001 Access AIML-B student ({s_aimlb}): HTTP {res_aimlb.status_code} (Expected 403 Forbidden)")
    print(f"F001 Access CS-A student ({s_csa}): HTTP {res_csa.status_code} (Expected 403 Forbidden)")
    print(f"F001 Access CS-B student ({s_csb}): HTTP {res_csb.status_code} (Expected 403 Forbidden)")
    assert res_itb.status_code == 403
    assert res_aimlb.status_code == 403
    assert res_csa.status_code == 403
    assert res_csb.status_code == 403

    # 3. Testing Faculty F005 (Group 2: IT-B + CS-B)
    print("\n--- 3. Testing Faculty F005 (Group 2: IT-B + CS-B) ---")
    f005_token = login("f005", "Faculty@123")
    headers_f005 = {"Authorization": f"Bearer {f005_token}"}

    f005_dash = requests.get(f"{BASE_URL}/api/dashboard/faculty", headers=headers_f005).json()
    assigned_classes_f005 = [f"{c['departmentCode']}-{c['divisionName']}" for c in f005_dash['assignedClasses']]
    print(f"F005 Assigned Classes from Dashboard: {assigned_classes_f005}")

    f005_search = requests.get(f"{BASE_URL}/api/students?size=200", headers=headers_f005).json()['data']['content']
    print(f"F005 Search Returns: {len(f005_search)} students (Expected 60: 30 IT-B + 30 CS-B)")
    assert len(f005_search) == 60
    assert all(s['divisionName'] in ['IT-B', 'CS-B'] for s in f005_search)

    res_itb_f005 = requests.get(f"{BASE_URL}/api/students/{s_itb}", headers=headers_f005)
    res_csb_f005 = requests.get(f"{BASE_URL}/api/students/{s_csb}", headers=headers_f005)
    res_ita_f005 = requests.get(f"{BASE_URL}/api/students/{s_ita}", headers=headers_f005)
    res_aimlb_f005 = requests.get(f"{BASE_URL}/api/students/{s_aimlb}", headers=headers_f005)
    print(f"F005 Access IT-B student ({s_itb}): HTTP {res_itb_f005.status_code} (Expected 200)")
    print(f"F005 Access CS-B student ({s_csb}): HTTP {res_csb_f005.status_code} (Expected 200)")
    print(f"F005 Access IT-A student ({s_ita}): HTTP {res_ita_f005.status_code} (Expected 403 Forbidden)")
    print(f"F005 Access AIML-B student ({s_aimlb}): HTTP {res_aimlb_f005.status_code} (Expected 403 Forbidden)")
    assert res_itb_f005.status_code == 200
    assert res_csb_f005.status_code == 200
    assert res_ita_f005.status_code == 403
    assert res_aimlb_f005.status_code == 403

    # 4. Testing Faculty F009 (Group 3: AIML-B + CS-A)
    print("\n--- 4. Testing Faculty F009 (Group 3: AIML-B + CS-A) ---")
    f009_token = login("f009", "Faculty@123")
    headers_f009 = {"Authorization": f"Bearer {f009_token}"}

    f009_dash = requests.get(f"{BASE_URL}/api/dashboard/faculty", headers=headers_f009).json()
    assigned_classes_f009 = [f"{c['departmentCode']}-{c['divisionName']}" for c in f009_dash['assignedClasses']]
    print(f"F009 Assigned Classes from Dashboard: {assigned_classes_f009}")

    f009_search = requests.get(f"{BASE_URL}/api/students?size=200", headers=headers_f009).json()['data']['content']
    print(f"F009 Search Returns: {len(f009_search)} students (Expected 60: 30 AIML-B + 30 CS-A)")
    assert len(f009_search) == 60
    assert all(s['divisionName'] in ['AIML-B', 'CS-A'] for s in f009_search)

    res_aimlb_f009 = requests.get(f"{BASE_URL}/api/students/{s_aimlb}", headers=headers_f009)
    res_csa_f009 = requests.get(f"{BASE_URL}/api/students/{s_csa}", headers=headers_f009)
    res_ita_f009 = requests.get(f"{BASE_URL}/api/students/{s_ita}", headers=headers_f009)
    res_csb_f009 = requests.get(f"{BASE_URL}/api/students/{s_csb}", headers=headers_f009)
    print(f"F009 Access AIML-B student ({s_aimlb}): HTTP {res_aimlb_f009.status_code} (Expected 200)")
    print(f"F009 Access CS-A student ({s_csa}): HTTP {res_csa_f009.status_code} (Expected 200)")
    print(f"F009 Access IT-A student ({s_ita}): HTTP {res_ita_f009.status_code} (Expected 403 Forbidden)")
    print(f"F009 Access CS-B student ({s_csb}): HTTP {res_csb_f009.status_code} (Expected 403 Forbidden)")
    assert res_aimlb_f009.status_code == 200
    assert res_csa_f009.status_code == 200
    assert res_ita_f009.status_code == 403
    assert res_csb_f009.status_code == 403

    # 5. Testing Prediction Access Restriction
    print("\n--- 5. Testing Prediction Authorization Enforcement ---")
    pred_res_auth = requests.get(f"{BASE_URL}/api/predictions/student/{s_ita}/latest", headers=headers_f001)
    print(f"F001 View Prediction IT-A student ({s_ita}): HTTP {pred_res_auth.status_code} (Expected 200)")
    assert pred_res_auth.status_code == 200
    pred_res_unauth = requests.get(f"{BASE_URL}/api/predictions/student/{s_itb}/latest", headers=headers_f001)
    print(f"F001 View Prediction IT-B student ({s_itb}): HTTP {pred_res_unauth.status_code} (Expected 403 Forbidden)")
    assert pred_res_unauth.status_code == 403

    # 6. Testing Academic Performance Authorization Enforcement
    print("\n--- 6. Testing Academic Record Authorization Enforcement ---")
    att_res_auth = requests.get(f"{BASE_URL}/api/academic/attendance/student/{s_ita}", headers=headers_f001)
    print(f"F001 View Attendance IT-A student ({s_ita}): HTTP {att_res_auth.status_code} (Expected 200)")
    assert att_res_auth.status_code == 200
    att_res_unauth = requests.get(f"{BASE_URL}/api/academic/attendance/student/{s_itb}", headers=headers_f001)
    print(f"F001 View Attendance unauthorized IT-B student ({s_itb}): HTTP {att_res_unauth.status_code} (Expected 403 Forbidden)")
    assert att_res_unauth.status_code == 403

    att_post_unauth = requests.post(f"{BASE_URL}/api/academic/attendance", 
        json={"studentId": s_itb, "subjectId": 1, "semesterId": 1, "totalLectures": 40, "attendedLectures": 35, "recordMonth": "October 2026"}, 
        headers=headers_f001)
    print(f"F001 Record Attendance for unauthorized student ({s_itb}): HTTP {att_post_unauth.status_code} (Expected 403 Forbidden)")
    assert att_post_unauth.status_code == 403

    # 7. Testing Notice Dispatch Authorization Enforcement
    print("\n--- 7. Testing Notice Dispatch Authorization Enforcement ---")
    notice_res_unauth = requests.post(f"{BASE_URL}/api/notifications/send-notice",
        json={"title": "Test", "message": "Test Msg", "recipientType": "STUDENT", "studentId": s_itb},
        headers=headers_f001)
    print(f"F001 Send Notice to unauthorized student ({s_itb}): HTTP {notice_res_unauth.status_code} (Expected 403 Forbidden)")
    assert notice_res_unauth.status_code == 403

    print("\n==================================================================")
    print("ALL VERIFICATIONS AND DEMONSTRATION SCENARIOS PASSED WITH 100% SUCCESS!")
    print("==================================================================")

if __name__ == "__main__":
    main()
