import requests
import json

# Faculty login
login_url = 'http://localhost:8081/api/auth/faculty/login'
login_data = {'fullName': 'Dr. Rajesh Iyer', 'facultyId': 'f001'}
resp = requests.post(login_url, json=login_data)
token = resp.json().get('token')
headers = {'Authorization': 'Bearer ' + token}

student_id = 64

# Test assessment filters
print('Testing assessment filters for student', student_id)

# All assessments (no filter)
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), headers=headers)
print('\nAll assessments:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Internal Exams
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), params={'type': 'INTERNAL_EXAM'}, headers=headers)
print('Internal Exams:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Unit Tests
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), params={'type': 'UNIT_TEST'}, headers=headers)
print('Unit Tests:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Practicals
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), params={'type': 'PRACTICAL'}, headers=headers)
print('Practicals:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Assignments
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), params={'type': 'ASSIGNMENT'}, headers=headers)
print('Assignments:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Test semester results filter (should not have filter but let's check)
resp = requests.get('http://localhost:8081/api/academic/semester-results/student/' + str(student_id), headers=headers)
print('\nSemester Results:', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

# Test backlog filter
resp = requests.get('http://localhost:8081/api/academic/backlogs/student/' + str(student_id), headers=headers)
print('Backlogs (all):', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

resp = requests.get('http://localhost:8081/api/academic/backlogs/student/' + str(student_id), params={'status': 'PENDING'}, headers=headers)
print('Backlogs (PENDING):', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)

resp = requests.get('http://localhost:8081/api/academic/backlogs/student/' + str(student_id), params={'status': 'CLEARED'}, headers=headers)
print('Backlogs (CLEARED):', resp.status_code, len(resp.json()) if resp.status_code == 200 else resp.text)