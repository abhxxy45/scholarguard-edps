import pymysql
conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps', port=3306)
cursor = conn.cursor()

# Find Rahul Verma (CS-A-01)
cursor.execute('''
    SELECT s.id, s.roll_number, s.first_name, s.last_name, s.enrollment_number,
           d.name as department, d.code as dept_code,
           c.course_name, c.course_code,
           sem.semester_number,
           dv.division_name,
           u.username
    FROM students s
    JOIN departments d ON s.department_id = d.id
    JOIN courses c ON s.course_id = c.id
    JOIN semesters sem ON s.current_semester_id = sem.id
    JOIN divisions dv ON s.division_id = dv.id
    JOIN users u ON s.user_id = u.id
    WHERE s.roll_number = %s
''', ('CS-A-01',))
ra = cursor.fetchone()
print('=== RAHUL VERMA (CS-A-01) ===')
if ra:
    print('Student ID:', ra[0])
    print('Roll:', ra[1])
    print('Name:', ra[2], ra[3])
    print('Enrollment:', ra[4])
    print('Department:', ra[5], '(', ra[6], ')')
    print('Course:', ra[7], '(', ra[8], ')')
    print('Semester:', ra[9])
    print('Division:', ra[10])
    print('Username:', ra[11])

ra_id = ra[0] if ra else None

# Get Rahul's academic performance
cursor.execute('''
    SELECT COUNT(a.id) as total_assessments,
           SUM(CASE WHEN a.is_passed = 0 THEN 1 ELSE 0 END) as failed,
           AVG(a.obtained_marks / a.max_marks * 100) as avg_pct
    FROM academic_assessments a
    WHERE a.student_id = %s
''', (ra_id,))
ac = cursor.fetchone()
print('Assessments:', ac[0], 'total,', ac[1], 'failed, avg=%.1f%%' % ac[2])

# Attendance
cursor.execute('''
    SELECT AVG(attendance_percentage) as avg_att
    FROM attendance_records
    WHERE student_id = %s
''', (ra_id,))
att = cursor.fetchone()
print('Average Attendance: %.1f%%' % att[0])

# Semester result
cursor.execute('''
    SELECT sgpa, cgpa, result_status, backlogs_count, backlog_subjects
    FROM semester_results
    WHERE student_id = %s
    ORDER BY semester_id DESC
    LIMIT 1
''', (ra_id,))
sr = cursor.fetchone()
print('Semester Result: SGPA=%s, CGPA=%s, Status=%s, Backlogs=%s' % (sr[0], sr[1], sr[2], sr[3]))

# ML Prediction
cursor.execute('''
    SELECT dropout_probability, risk_category, model_version, prediction_date, feature_importance_json
    FROM ml_predictions
    WHERE student_id = %s
    ORDER BY prediction_date DESC
    LIMIT 1
''', (ra_id,))
mp = cursor.fetchone()
print('ML Prediction: Risk=%s, Probability=%.1f%%, Model=%s, Date=%s' % (mp[1], mp[0]*100, mp[2], mp[3]))

# Recommendations
cursor.execute('SELECT COUNT(*) FROM recommendations WHERE student_id = %s', (ra_id,))
rec = cursor.fetchone()
print('Recommendations:', rec[0])

# Interventions
cursor.execute('SELECT COUNT(*) FROM interventions WHERE student_id = %s', (ra_id,))
inv = cursor.fetchone()
print('Interventions:', inv[0])

cursor.close()
conn.close()