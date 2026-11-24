import requests
import json
import pymysql

# Find a student in a division NOT assigned to Dr. Rajesh Iyer
# Dr. Rajesh Iyer is assigned to divisions 25 (IT-A) and 27 (AIML-A)
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()
cursor.execute('SELECT id, roll_number, division_id FROM students WHERE division_id NOT IN (25, 27) LIMIT 1')
row = cursor.fetchone()
print('Unauthorized student test:', row)
if row:
    unauthorized_student_id = row[0]
    print('Testing faculty access to student', unauthorized_student_id, '(' + row[1] + ') in division', row[2])
    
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