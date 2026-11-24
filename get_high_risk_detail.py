import pymysql
conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps', port=3306)
cursor = conn.cursor()

# Get detailed info for Student 63 (Payal Mishra, IT-B-30)
cursor.execute('''
    SELECT s.id, s.roll_number, s.first_name, s.last_name, s.enrollment_number,
           d.name as department, d.code as dept_code,
           c.course_name, c.course_code,
           sem.semester_number,
           dv.division_name,
           u.username, u.email
    FROM students s
    JOIN departments d ON s.department_id = d.id
    JOIN courses c ON s.course_id = c.id
    JOIN semesters sem ON s.current_semester_id = sem.id
    JOIN divisions dv ON s.division_id = dv.id
    JOIN users u ON s.user_id = u.id
    WHERE s.id = 63
''')
print('=== HIGH-RISK STUDENT: PAYAL MISHRA (IT-B-30) ===')
st = cursor.fetchone()
print('Student ID:', st[0])
print('Roll:', st[1])
print('Name:', st[2], st[3])
print('Enrollment:', st[4])
print('Department:', st[5], '(', st[6], ')')
print('Course:', st[7], '(', st[8], ')')
print('Semester:', st[9])
print('Division:', st[10])
print('Username:', st[11])
print('Email:', st[12])

# Subject-wise assessments
cursor.execute('''
    SELECT sub.subject_code, sub.subject_name, a.assessment_type, a.assessment_name,
           a.max_marks, a.obtained_marks, a.is_passed,
           (a.obtained_marks / a.max_marks * 100) as pct
    FROM academic_assessments a
    JOIN subjects sub ON a.subject_id = sub.id
    WHERE a.student_id = 63
    ORDER BY sub.subject_code, a.assessment_type
''')
print('\n--- SUBJECT-WISE ASSESSMENTS ---')
for row in cursor.fetchall():
    print('%s (%s) - %s: %s - %.2f/%.2f (%.1f%%) %s' % (row[0], row[1], row[2], row[3], row[5], row[4], row[6], 'PASS' if row[7] else 'FAIL'))

# Attendance by subject
cursor.execute('''
    SELECT sub.subject_code, sub.subject_name, ar.attendance_percentage, ar.attended_lectures, ar.total_lectures
    FROM attendance_records ar
    JOIN subjects sub ON ar.subject_id = sub.id
    WHERE ar.student_id = 63
''')
print('\n--- ATTENDANCE BY SUBJECT ---')
for row in cursor.fetchall():
    print('%s (%s): %.1f%% (%d/%d)' % (row[0], row[1], row[2], row[3], row[4]))

# Semester results
cursor.execute('''
    SELECT sr.semester_number, sr.sgpa, sr.cgpa, sr.result_status, sr.backlogs_count, sr.backlog_subjects, sr.declared_date
    FROM semester_results sr
    WHERE sr.student_id = 63
    ORDER BY sr.semester_id
''')
print('\n--- SEMESTER RESULTS ---')
for row in cursor.fetchall():
    print('Sem %d: SGPA=%s, CGPA=%s, Status=%s, Backlogs=%d, Subjects=%s, Date=%s' % (row[0], row[1], row[2], row[3], row[4], row[5], row[6]))

# ML Prediction details
cursor.execute('''
    SELECT mp.dropout_probability, mp.risk_category, mp.model_version, mp.prediction_date, mp.feature_importance_json
    FROM ml_predictions mp
    WHERE mp.student_id = 63
    ORDER BY mp.prediction_date DESC
    LIMIT 1
''')
print('\n--- ML PREDICTION ---')
mp = cursor.fetchone()
print('Risk Category:', mp[1])
print('Dropout Probability: %.1f%%' % (mp[0]*100))
print('Model Version:', mp[2])
print('Prediction Date:', mp[3])
import json
feat = json.loads(mp[4])
print('Feature Importance:')
for k, v in feat.items():
    print('  %s: %.3f' % (k, v))

# Backlogs
cursor.execute('''
    SELECT br.subject_id, sub.subject_code, sub.subject_name, br.backlog_status, br.exam_session, br.attempts_count, br.remarks
    FROM backlog_records br
    JOIN subjects sub ON br.subject_id = sub.id
    WHERE br.student_id = 63
''')
print('\n--- BACKLOG RECORDS ---')
for row in cursor.fetchall():
    print('%s (%s): %s, Session=%s, Attempts=%d, Remarks=%s' % (row[1], row[2], row[3], row[4], row[5], row[6]))

# Fee status
cursor.execute('SELECT fee_status, fee_pending_amount FROM students WHERE id = 63')
fee = cursor.fetchone()
print('\nFee Status:', fee[0], 'Pending:', fee[1])

cursor.close()
conn.close()