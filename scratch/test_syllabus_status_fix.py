import requests

BASE_URL = 'http://localhost:8081/api'

def login(username, password):
    res = requests.post(f'{BASE_URL}/auth/login', json={'usernameOrEmail': username, 'password': password})
    if res.status_code == 200:
        return res.json().get('token')
    return None

admin_token = login('admin', 'Admin@123')
f001_token = login('f001', 'Faculty@123')

print('Admin Token:', bool(admin_token))
print('F001 Token:', bool(f001_token))

# 1. Fetch syllabus list as Admin
res = requests.get(f'{BASE_URL}/syllabus', headers={'Authorization': f'Bearer {admin_token}'})
assert res.status_code == 200, f'Expected 200, got {res.status_code}'
items = res.json()
print('Total curriculum courses returned:', len(items))

# 2. Check AI101 (Problem Solving with C)
ai101 = next((i for i in items if i.get('subjectCode') == 'AI101'), None)
assert ai101 is not None, 'AI101 not found'
print('\nAI101 Details in syllabus summary list:')
for k in ['subjectId', 'subjectCode', 'subjectName', 'courseName', 'semesterNumber', 'hasSyllabus', 'syllabusAvailable', 'status', 'totalUnits']:
    print(f'  {k}: {ai101.get(k)}')

assert ai101['hasSyllabus'] == True, 'AI101 hasSyllabus must be True'
assert ai101['syllabusAvailable'] == True, 'AI101 syllabusAvailable must be True'
assert ai101['status'] == 'AVAILABLE', f"AI101 status must be 'AVAILABLE', got {ai101['status']}"
assert ai101['totalUnits'] == 5, f"AI101 totalUnits must be 5, got {ai101['totalUnits']}"

# 3. Check statuses across all items
status_counts = {}
for item in items:
    st = item.get('status')
    status_counts[st] = status_counts.get(st, 0) + 1
print('\nStatus counts across all items:', status_counts)

# 4. Check all 4 programs
programs = set(i.get('courseName') for i in items)
print('Programs covered:', programs)
expected_programs = {
    'B.Sc. Information Technology',
    'B.Sc. Computer Science',
    'B.Sc. Artificial Intelligence and Machine Learning',
    'B.Sc. Data Science'
}
assert expected_programs.issubset(programs), f"Missing programs: {expected_programs - programs}"

# 5. Check semesters 1-6
semesters = set(i.get('semesterNumber') for i in items)
print('Semesters covered:', sorted(list(semesters)))
assert semesters == {1, 2, 3, 4, 5, 6}, f"Expected semesters 1-6, got {semesters}"

# 6. Check for undefined or null course/semester/subject
undefined_checks = [i for i in items if not i.get('courseName') or not i.get('courseCode') or not i.get('semesterNumber') or not i.get('subjectName') or 'undefined' in str(i.get('courseName')).lower()]
print('Undefined/invalid items:', len(undefined_checks))
assert len(undefined_checks) == 0, f"Found {len(undefined_checks)} invalid items"

# 7. Check View API for AI101
view_res = requests.get(f"{BASE_URL}/syllabus/subject/{ai101['subjectId']}", headers={'Authorization': f'Bearer {admin_token}'})
assert view_res.status_code == 200, f'Expected 200, got {view_res.status_code}'
ai101_view = view_res.json()
print('\nAI101 View API Response:')
print('  Subject Name:', ai101_view.get('subjectName'))
print('  Status:', ai101_view.get('status'))
print('  Units count:', len(ai101_view.get('units', [])))
assert ai101_view.get('status') == 'AVAILABLE', f"View status must be AVAILABLE, got {ai101_view.get('status')}"
assert len(ai101_view.get('units', [])) == 5, f"Expected 5 units, got {len(ai101_view.get('units', []))}"

# 8. Check Faculty view for AI101
faculty_res = requests.get(f"{BASE_URL}/syllabus", headers={'Authorization': f'Bearer {f001_token}'})
assert faculty_res.status_code == 200, f'Faculty fetch failed: {faculty_res.status_code}'
f_items = faculty_res.json()
f_ai101 = next((i for i in f_items if i.get('subjectCode') == 'AI101'), None)
assert f_ai101 is not None, 'Faculty f001 should see assigned AI101'
assert f_ai101['status'] == 'AVAILABLE'
assert f_ai101['hasSyllabus'] == True
assert f_ai101['syllabusAvailable'] == True
print('Faculty view for AI101: status = AVAILABLE, hasSyllabus = True, syllabusAvailable = True')

# 9. Test a subject WITHOUT syllabus
# Create a temporary subject under semester 1 of BSC_IT (admin only)
print('\nTesting course WITHOUT syllabus:')
create_sub_res = requests.post(f'{BASE_URL}/academic/subjects', headers={'Authorization': f'Bearer {admin_token}'}, json={
    'subjectCode': 'TEST_NOSYL_01',
    'subjectName': 'Special Topics in Quantum Computing (Elective)',
    'credits': 3,
    'semesterId': 1,
    'category': 'Generic Elective',
    'isPractical': False
})
print('Create test subject status:', create_sub_res.status_code)
test_sub_id = create_sub_res.json().get('id') if create_sub_res.status_code in [200, 201] else None

if test_sub_id:
    import pymysql
    try:
        # Fetch summaries again
        res_after = requests.get(f'{BASE_URL}/syllabus', headers={'Authorization': f'Bearer {admin_token}'})
        test_item = next((i for i in res_after.json() if i.get('subjectId') == test_sub_id), None)
        assert test_item is not None, 'Test subject should appear in summaries'
        print('Test subject without syllabus:')
        print('  hasSyllabus:', test_item.get('hasSyllabus'))
        print('  syllabusAvailable:', test_item.get('syllabusAvailable'))
        print('  status:', test_item.get('status'))
        print('  totalUnits:', test_item.get('totalUnits'))
        assert test_item.get('hasSyllabus') == False, 'hasSyllabus must be False'
        assert test_item.get('syllabusAvailable') == False, 'syllabusAvailable must be False'
        assert test_item.get('status') == 'NOT_ADDED', f"status must be NOT_ADDED, got {test_item.get('status')}"
        assert test_item.get('totalUnits') == 0, 'totalUnits must be 0'

        # Fetch detail for test subject
        detail_res = requests.get(f'{BASE_URL}/syllabus/subject/{test_sub_id}', headers={'Authorization': f'Bearer {admin_token}'})
        assert detail_res.status_code == 200
        detail = detail_res.json()
        print('Test subject detail API:')
        print('  status:', detail.get('status'))
        print('  units:', len(detail.get('units', [])))
        assert detail.get('status') == 'NOT_ADDED', f"Detail status must be NOT_ADDED, got {detail.get('status')}"
        assert len(detail.get('units', [])) == 0, 'Units must be empty'
        print('Verified course WITHOUT syllabus: correctly reports NOT_ADDED and 0 units!')
    finally:
        # Cleanup test subject using pymysql
        conn = pymysql.connect(host='127.0.0.1', port=3306, user='root', password='', db='edps')
        with conn.cursor() as cur:
            cur.execute('DELETE FROM subjects WHERE id = %s', (test_sub_id,))
        conn.commit()
        conn.close()
        print('Cleaned up test subject record from edps db')

print('\n============================================================')
print('ALL SYLLABUS STATUS CHECKS PASSED SUCCESSFULLY!')
print('============================================================')
