import requests
import json

# Student login with fullName and rollNumber
login_url = 'http://localhost:8081/api/auth/student/login'
login_data = {'fullName': 'Payal Mishra', 'rollNumber': 'IT-B-30'}
resp = requests.post(login_url, json=login_data)
token = resp.json().get('token')
headers = {'Authorization': 'Bearer ' + token}

# Generate recommendations
gen_url = 'http://localhost:8081/api/recommendations/generate/63'
resp = requests.post(gen_url, headers=headers)
print('Generate recommendations:', resp.status_code)
if resp.status_code == 200:
    recs = resp.json()
    print('Total recommendations:', len(recs))
    for r in recs:
        print('  -', r['recommendationType'], ':', r['title'])

# Test idempotency - call again
resp = requests.post(gen_url, headers=headers)
print('\nSecond call (idempotency test):', resp.status_code)
if resp.status_code == 200:
    recs = resp.json()
    print('Total recommendations:', len(recs))
    for r in recs:
        print('  -', r['recommendationType'], ':', r['title'])