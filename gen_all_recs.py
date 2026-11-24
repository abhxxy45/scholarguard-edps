import requests
import json

# Admin login
login_url = 'http://localhost:8081/api/auth/admin/login'
login_data = {'usernameOrEmail': 'admin', 'password': 'Admin@123'}
resp = requests.post(login_url, json=login_data)
print('Admin Login:', resp.status_code)
if resp.status_code != 200:
    print('Error:', resp.text)
    exit(1)

token = resp.json().get('token')
headers = {'Authorization': 'Bearer ' + token}

# High-risk student IDs from the earlier analysis
high_risk_students = [
    183, 153, 123, 63, 93, 33, 149, 119, 59, 89, 29, 179,
    92, 32, 182, 152, 122, 62, 121, 61, 91, 31, 181, 151,
    178, 148, 118, 58, 88, 28
]

print('Generating recommendations for', len(high_risk_students), 'HIGH-risk students...')

for student_id in high_risk_students:
    gen_url = 'http://localhost:8081/api/recommendations/generate/' + str(student_id)
    resp = requests.post(gen_url, headers=headers)
    if resp.status_code == 200:
        recs = resp.json()
        print('Student', student_id, ':', len(recs), 'recommendations')
        for r in recs:
            print('  -', r['recommendationType'])
    else:
        print('Student', student_id, ': ERROR', resp.status_code, resp.text[:200])

print('\nDone!')