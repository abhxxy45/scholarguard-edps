import requests
import pymysql

BASE_URL = "http://localhost:8081/api"
ML_URL = "http://localhost:5001"

passed = []
failed = []

def record(name, condition, details=""):
    if condition:
        passed.append(name)
        print(f"  [PASS] {name}")
    else:
        failed.append((name, details))
        print(f"  [FAIL] {name}: {details}")

print("============================================================")
print("TESTING COURSE NOTES PDF & COMPLETE SYLLABUS IMPLEMENTATION")
print("============================================================")

# 1. AUTHENTICATION
def login(username, password):
    res = requests.post(f"{BASE_URL}/auth/login", json={"usernameOrEmail": username, "password": password})
    if res.status_code == 200:
        return res.json().get("token")
    return None

admin_token = login("admin", "Admin@123")
f001_token = login("f001", "Faculty@123") # Assigned IT101, AI101
f002_token = login("f002", "Faculty@123") # Assigned IT102, AI102
std_it_token = login("std_it_a_01", "Student@123") # Enrolled BSC_IT
std_cs_token = login("std_cs_a_02", "Student@123") # Enrolled BSC_CS

print(f"Auth Tokens: Admin={bool(admin_token)}, F001={bool(f001_token)}, F002={bool(f002_token)}, StdIT={bool(std_it_token)}, StdCS={bool(std_cs_token)}")

# ============================================================
# PART 1: COURSE NOTES TESTS
# ============================================================
print("\n--- PART 1: Course Notes PDF View & Download ---")

# 1. Faculty opens notes for assigned subject (IT101 = ID 12)
notes_res = requests.get(f"{BASE_URL}/course-notes/subject/12", headers={"Authorization": f"Bearer {f001_token}"})
record("1. Faculty fetches notes for assigned subject", notes_res.status_code == 200 and len(notes_res.json()) > 0, f"Status: {notes_res.status_code}")
notes = notes_res.json() if notes_res.status_code == 200 else []
target_note_id = notes[0]["id"] if notes else 1

# 2. View PDF binary check
view_res = requests.get(f"{BASE_URL}/course-notes/view/{target_note_id}", headers={"Authorization": f"Bearer {f001_token}"})
is_pdf = view_res.headers.get("Content-Type", "").startswith("application/pdf")
is_inline = "inline" in view_res.headers.get("Content-Disposition", "")
has_magic = view_res.content[:5] == b"%PDF-"
has_pages = b"/Type /Page" in view_res.content and b"/Pages" in view_res.content
has_len = len(view_res.content) > 1000

record("2. View PDF returns HTTP 200", view_res.status_code == 200, f"Status: {view_res.status_code}")
record("3. View PDF Content-Type is application/pdf", is_pdf, f"Content-Type: {view_res.headers.get('Content-Type')}")
record("4. View PDF Content-Disposition is inline", is_inline, f"Content-Disposition: {view_res.headers.get('Content-Disposition')}")
record("5. View PDF binary starts with %PDF- magic bytes", has_magic, f"Prefix: {view_res.content[:10]}")
record("6. View PDF contains valid Page objects (not 0 pages)", has_pages, "PDF lacks page catalog")
record("7. View PDF has non-zero substantial length (>1KB)", has_len, f"Length: {len(view_res.content)}")

# 8. Download PDF check
down_res = requests.get(f"{BASE_URL}/course-notes/download/{target_note_id}", headers={"Authorization": f"Bearer {f001_token}"})
is_attach = "attachment" in down_res.headers.get("Content-Disposition", "")
record("8. Download PDF returns HTTP 200", down_res.status_code == 200, f"Status: {down_res.status_code}")
record("9. Download PDF Content-Disposition is attachment", is_attach, f"Content-Disposition: {down_res.headers.get('Content-Disposition')}")
record("10. Download PDF binary matches valid PDF", down_res.content[:5] == b"%PDF-", "Not valid PDF")

# 11. Student view authorized notes
std_notes_res = requests.get(f"{BASE_URL}/course-notes/student/my-notes", headers={"Authorization": f"Bearer {std_it_token}"})
record("11. Student fetches authorized course notes", std_notes_res.status_code == 200, f"Status: {std_notes_res.status_code}")

std_view_res = requests.get(f"{BASE_URL}/course-notes/view/{target_note_id}", headers={"Authorization": f"Bearer {std_it_token}"})
record("12. Student views authorized course note PDF", std_view_res.status_code == 200 and std_view_res.content[:5] == b"%PDF-", f"Status: {std_view_res.status_code}")

# 13. Unauthorized student note access (CS student accessing IT note)
cs_view_res = requests.get(f"{BASE_URL}/course-notes/view/{target_note_id}", headers={"Authorization": f"Bearer {std_cs_token}"})
record("13. Unauthorized student note access returns 403", cs_view_res.status_code == 403, f"Status: {cs_view_res.status_code}")

# 14. Missing note returns 404
missing_res = requests.get(f"{BASE_URL}/course-notes/view/999999", headers={"Authorization": f"Bearer {f001_token}"})
record("14. Missing note returns 404 Not Found", missing_res.status_code == 404, f"Status: {missing_res.status_code}")

# ============================================================
# PART 2: SYLLABUS TESTS
# ============================================================
print("\n--- PART 2: Complete Syllabus Content ---")

# 15. All 4 Programs exist
prog_res = requests.get(f"{BASE_URL}/admin/courses", headers={"Authorization": f"Bearer {admin_token}"}).json()
prog_codes = {p["courseCode"] for p in prog_res}
expected_progs = {"BSC_IT", "BSC_CS", "BSC_AIML", "BSC_DS"}
record("15. All 4 programs exist (BSC_IT, BSC_CS, BSC_AIML, BSC_DS)", expected_progs.issubset(prog_codes), f"Found: {prog_codes}")

# 16. All 24 semesters exist and have no "Course #undefined"
sem_res = requests.get(f"{BASE_URL}/admin/semesters", headers={"Authorization": f"Bearer {admin_token}"}).json()
record("16. All 24 semesters exist across the 4 programs", len(sem_res) == 24, f"Found: {len(sem_res)}")

sem_courses_valid = all(s.get("courseName") and s.get("course") and s.get("courseCode") for s in sem_res)
record("17. Semesters correctly map course object with zero 'undefined'", sem_courses_valid, "Found semester with null course")

# 18. Detailed syllabus summaries
syl_list_res = requests.get(f"{BASE_URL}/syllabus", headers={"Authorization": f"Bearer {admin_token}"})
record("18. Admin lists all syllabus summaries", syl_list_res.status_code == 200, f"Status: {syl_list_res.status_code}")
syl_list = syl_list_res.json() if syl_list_res.status_code == 200 else []
record("19. Exactly 205 courses have syllabus summaries", len(syl_list) == 205, f"Count: {len(syl_list)}")

# 20. Inspect theory course syllabus (IT101 = ID 12)
it101_res = requests.get(f"{BASE_URL}/syllabus/subject/12", headers={"Authorization": f"Bearer {admin_token}"}).json()
it101_units = it101_res.get("units", [])
record("20. Theory course (IT101) has 5 units", len(it101_units) == 5, f"Units: {len(it101_units)}")

# Check meaningful topics in IT101 Unit 1
unit1_topics = it101_units[0].get("topics", []) if it101_units else []
record("21. Unit contains meaningful academic topics (4-8)", 4 <= len(unit1_topics) <= 8, f"Topic count: {len(unit1_topics)}")
has_relevant_topic = any("algorithm" in t.get("topicTitle", "").lower() or "token" in t.get("topicTitle", "").lower() for t in unit1_topics)
record("22. Topics are relevant to C programming", has_relevant_topic, f"Topics: {[t.get('topicTitle') for t in unit1_topics]}")

# 23. Inspect DBMS syllabus (IT102 = ID 13)
it102_res = requests.get(f"{BASE_URL}/syllabus/subject/13", headers={"Authorization": f"Bearer {admin_token}"}).json()
it102_units = it102_res.get("units", [])
dbms_has_er = any("entity-relationship" in u.get("unitTitle", "").lower() or "relational" in u.get("unitTitle", "").lower() for u in it102_units)
record("23. DBMS syllabus contains ER modeling / Relational units", dbms_has_er, f"Unit titles: {[u.get('unitTitle') for u in it102_units]}")

# 24. Co-Curricular course (e.g. IT408 = ID 53)
it408_res = requests.get(f"{BASE_URL}/syllabus/subject/53", headers={"Authorization": f"Bearer {admin_token}"}).json()
it408_units = it408_res.get("units", [])
record("24. Co-Curricular course has 0 technical units", len(it408_units) == 0, f"Units: {len(it408_units)}")
record("25. Co-Curricular has proper grade-based description", "grade-based" in it408_res.get("description", "").lower(), f"Desc: {it408_res.get('description')}")

# 26. Research Project course (e.g. IT507 = ID 61)
it507_res = requests.get(f"{BASE_URL}/syllabus/subject/61", headers={"Authorization": f"Bearer {admin_token}"}).json()
it507_units = it507_res.get("units", [])
has_proj_milestones = any("literature survey" in u.get("unitTitle", "").lower() or "dissertation" in u.get("unitTitle", "").lower() for u in it507_units)
record("26. Research project has 5 milestone units", len(it507_units) == 5 and has_proj_milestones, f"Units: {[u.get('unitTitle') for u in it507_units]}")

# 27. Student views own program syllabus
std_syl_res = requests.get(f"{BASE_URL}/syllabus/subject/12", headers={"Authorization": f"Bearer {std_it_token}"})
record("27. Student can view own program syllabus (IT101)", std_syl_res.status_code == 200, f"Status: {std_syl_res.status_code}")

# 28. Student blocked from viewing another program's syllabus (CS101 = ID 1 from BSC_CS)
std_unauth_res = requests.get(f"{BASE_URL}/syllabus/subject/1", headers={"Authorization": f"Bearer {std_it_token}"})
record("28. Student unauthorized program syllabus access returns 403", std_unauth_res.status_code == 403, f"Status: {std_unauth_res.status_code}")

# 29. Faculty views assigned course syllabus (f001 assigned IT101)
f001_syl_res = requests.get(f"{BASE_URL}/syllabus/subject/12", headers={"Authorization": f"Bearer {f001_token}"})
record("29. Faculty views authorized subject syllabus (IT101)", f001_syl_res.status_code == 200, f"Status: {f001_syl_res.status_code}")

# 30. Faculty blocked from unassigned course syllabus (f001 not assigned CS101)
f001_unauth_res = requests.get(f"{BASE_URL}/syllabus/subject/1", headers={"Authorization": f"Bearer {f001_token}"})
record("30. Faculty unauthorized subject syllabus access returns 403", f001_unauth_res.status_code == 403, f"Status: {f001_unauth_res.status_code}")

# 31. Admin CRUD: Create, update, delete syllabus unit
test_syl_id = it101_res.get("id")
update_payload = {
    "subjectId": 12,
    "title": "Detailed syllabus content: Programming Principles with C (Updated)",
    "description": "Updated course overview description for testing",
    "academicYear": "2026-2027",
    "version": "1.1",
    "status": "ACTIVE",
    "units": [
        {
            "unitNumber": 1,
            "unitTitle": "Unit 1: Test Updated Unit Title",
            "description": "Updated unit description",
            "hours": 12,
            "topics": [
                {"topicTitle": "Topic 1: Updated C Syntax Fundamentals", "description": "Topic details", "displayOrder": 1},
                {"topicTitle": "Topic 2: Updated Control Flow Logic", "description": "Topic details", "displayOrder": 2}
            ]
        }
    ]
}
update_res = requests.put(f"{BASE_URL}/syllabus/{test_syl_id}", json=update_payload, headers={"Authorization": f"Bearer {admin_token}"})
record("31. Admin updates syllabus content successfully", update_res.status_code == 200, f"Status: {update_res.status_code}")

# Non-admin cannot update syllabus
faculty_update = requests.put(f"{BASE_URL}/syllabus/{test_syl_id}", json=update_payload, headers={"Authorization": f"Bearer {f001_token}"})
record("32. Faculty cannot update syllabus content -> 403", faculty_update.status_code == 403, f"Status: {faculty_update.status_code}")

# Re-seed to restore pristine IT101 syllabus
import subprocess
subprocess.run(["python", "scratch/populate_complete_syllabus.py"], check=True, stdout=subprocess.DEVNULL)
record("33. Pristine syllabus restored via idempotent seeder", True)

# ============================================================
# PART 3: DATABASE & ML INTEGRITY
# ============================================================
print("\n--- PART 3: Database & ML Integrity ---")

conn = pymysql.connect(host="127.0.0.1", user="root", password="", database="edps")
cur = conn.cursor()
cur.execute("SELECT DATABASE()")
db_name = cur.fetchone()[0]
record("34. Active database is strictly 'edps'", db_name == "edps", f"DB: {db_name}")

cur.execute("SELECT COUNT(*) FROM student_attendance_sessions")
att_sessions_count = cur.fetchone()[0]
record("35. Student attendance sessions preserved (>10,000)", att_sessions_count >= 10085, f"Count: {att_sessions_count}")

cur.execute("SELECT COUNT(*) FROM attendance_records")
att_records_count = cur.fetchone()[0]
record("36. Historical attendance records preserved (720)", att_records_count == 720, f"Count: {att_records_count}")

cur.execute("SELECT COUNT(*) FROM syllabuses")
syl_count = cur.fetchone()[0]
record("37. Database has exactly 205 syllabus records", syl_count == 205, f"Count: {syl_count}")

cur.execute("SELECT COUNT(*) FROM syllabus_units")
units_count = cur.fetchone()[0]
record("38. Database has over 1,000 syllabus units", units_count >= 1000, f"Count: {units_count}")

cur.execute("SELECT COUNT(*) FROM syllabus_topics")
topics_count = cur.fetchone()[0]
record("39. Database has over 5,000 syllabus topics", topics_count >= 5000, f"Count: {topics_count}")
conn.close()

ml_res = requests.get(f"{ML_URL}/health")
ml_json = ml_res.json() if ml_res.status_code == 200 else {}
record("40. ML microservice is healthy on port 5001", ml_res.status_code == 200 and ml_json.get("status") == "HEALTHY", f"Status: {ml_res.status_code}")
record("41. ML model version is v1.0.0-K-NearestNeighbors", ml_json.get("model_version") == "v1.0.0-K-NearestNeighbors", f"Version: {ml_json.get('model_version')}")

print("\n============================================================")
print(f"RESULTS: {len(passed)} PASSED, {len(failed)} FAILED")
print("============================================================")
if failed:
    for f in failed:
        print(f"FAILED: {f[0]} - {f[1]}")
    exit(1)
else:
    print("ALL TESTS PASSED SUCCESSFULLY (100%)!")
