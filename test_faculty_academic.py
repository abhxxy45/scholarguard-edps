import requests
import json

# Faculty login
login_url = 'http://localhost:8081/api/auth/faculty/login'
login_data = {'fullName': 'Dr. Rajesh Iyer', 'facultyId': 'f001'}
resp = requests.post(login_url, json=login_data)
print('Faculty Login:', resp.status_code)
if resp.status_code != 200:
    print('Error:', resp.text)
    exit(1)

token = resp.json().get('token')
headers = {'Authorization': 'Bearer ' + token}

# Test academic performance for Devansh Yadav (student ID 64)
student_id = 64

# Get academic progress
resp = requests.get('http://localhost:8081/api/academic/progress/student/' + str(student_id), headers=headers)
print('\nAcademic Progress:', resp.status_code)
if resp.status_code == 200:
    print(json.dumps(resp.json(), indent=2))
else:
    print('Error:', resp.text)

# Get assessments
resp = requests.get('http://localhost:8081/api/academic/assessments/student/' + str(student_id), headers=headers)
print('\nAssessments:', resp.status_code)
if resp.status_code == 200:
    assessments = resp.json()
    print('Total assessments:', len(assessments))
    for a in assessments:
        print('  -', a['assessmentType'], ':', a['assessmentName'], '-', a['obtainedMarks'], '/', a['maxMarks'], '(', a['percentage'], '%)')
else:
    print('Error:', resp.text)

# Get semester results
resp = requests.get('http://localhost:8081/api/academic/semester-results/student/' + str(student_id), headers=headers)
print('\nSemester Results:', resp.status_code)
if resp.status_code == 200:
    sems = resp.json()
    print('Total semester results:', len(sems))
    for s in sems:
        print('  - Sem', s['semesterNumber'], ': SGPA', s['sgpa'], 'CGPA', s['cgpa'], s['resultStatus'])
else:
    print('Error:', resp.text)

# Get backlogs
resp = requests.get('http://localhost:8081/api/academic/backlogs/student/' + str(student_id), headers=headers)
print('\nBacklogs:', resp.status_code)
if resp.status_code == 200:
    backlogs = resp.json()
    print('Total backlogs:', len(backlogs))
    for b in backlogs:
        print('  -', b['subjectCode'], ':', b['backlogStatus'], b['examSession'])
else:
    print('Error:', resp.text)