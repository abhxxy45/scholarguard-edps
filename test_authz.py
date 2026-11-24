import requests
import json

# Test student accessing their own academic data
login_url = 'http://localhost:8081/api/auth/student/login'
login_data = {'fullName': 'Devansh Yadav', 'rollNumber': 'AIML-A-01'}
resp = requests.post(login_url, json=login_data)
print('Student Login:', resp.status_code)
if resp.status_code == 200:
    token = resp.json().get('token')
    headers = {'Authorization': 'Bearer ' + token}
    
    # Get my academic progress
    resp = requests.get('http://localhost:8081/api/academic/progress/me', headers=headers)
    print('\nMy Academic Progress:', resp.status_code)
    if resp.status_code == 200:
        print(json.dumps(resp.json(), indent=2))
    else:
        print('Error:', resp.text)
    
    # Get my assessments
    resp = requests.get('http://localhost:8081/api/academic/assessments/student/64', headers=headers)
    print('\nMy Assessments:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Test faculty accessing unauthorized student (should fail)
# Find a student not in AIML-A division
import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()
cursor.execute('SELECT id, roll_number, division_id FROM students WHERE division_id != 27 LIMIT 1')
row = cursor.fetchone()
print('\nUnauthorized student test:', row)
if row:
    unauthorized_student_id = row[0]
    print('Testing faculty access to student', unauthorized_student_id, '(' + row[1] + ')')
    
    # Faculty login
    login_url = 'http://localhost:8081/api/auth/faculty/login'
    login_data = {'fullName': 'Dr. Rajesh Iyer', 'facultyId': 'f001'}
    resp = requests.post(login_url, json=login_data)
    token = resp.json().get('token')
    headers = {'Authorization': 'Bearer ' + token}
    
    resp = requests.get('http://localhost:8081/api/academic/progress/student/' + str(unauthorized_student_id), headers=headers)
    print('Unauthorized access:', resp.status_code)
    if resp.status_code != 200:
        print('Correctly rejected:', resp.text[:200])
    else:
        print('ERROR: Should have been rejected!')

cursor.close()
conn.close()