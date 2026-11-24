import pymysql
conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps', port=3306)
cursor = conn.cursor()

# Find all HIGH risk students with their details
cursor.execute('''
    SELECT s.id, s.roll_number, s.first_name, s.last_name,
           d.code as dept_code, dv.division_name, sem.semester_number,
           mp.dropout_probability, mp.risk_category, mp.prediction_date,
           AVG(ar.attendance_percentage) as avg_att,
           COUNT(a.id) as total_assessments,
           SUM(CASE WHEN a.is_passed = 0 THEN 1 ELSE 0 END) as failed,
           AVG(a.obtained_marks / a.max_marks * 100) as avg_pct,
           sr.sgpa, sr.cgpa, sr.result_status, sr.backlogs_count,
           COUNT(CASE WHEN b.backlog_status = 'ACTIVE' THEN 1 END) as active_backlogs
    FROM students s
    JOIN departments d ON s.department_id = d.id
    JOIN semesters sem ON s.current_semester_id = sem.id
    JOIN divisions dv ON s.division_id = dv.id
    JOIN ml_predictions mp ON s.id = mp.student_id
    LEFT JOIN attendance_records ar ON s.id = ar.student_id
    LEFT JOIN academic_assessments a ON s.id = a.student_id
    LEFT JOIN semester_results sr ON s.id = sr.student_id AND sr.semester_id = s.current_semester_id
    LEFT JOIN backlog_records b ON s.id = b.student_id
    WHERE mp.risk_category = 'HIGH'
    GROUP BY s.id, s.roll_number, s.first_name, s.last_name, d.code, dv.division_name, sem.semester_number, mp.dropout_probability, mp.risk_category, mp.prediction_date, sr.sgpa, sr.cgpa, sr.result_status, sr.backlogs_count
    ORDER BY mp.dropout_probability DESC
''')
high_risk = cursor.fetchall()
print('=== HIGH RISK STUDENTS ===')
for hr in high_risk:
    print('\n---')
    print('Student ID:', hr[0])
    print('Roll:', hr[1])
    print('Name:', hr[2], hr[3])
    print('Dept:', hr[4], 'Division:', hr[5], 'Sem:', hr[6])
    print('Risk: %s (%.1f%%)' % (hr[8], hr[7]*100))
    print('Prediction Date:', hr[9])
    print('Attendance: %.1f%%' % hr[10])
    print('Assessments: %d total, %d failed, avg=%.1f%%' % (hr[11], hr[12], hr[13]))
    print('Semester: SGPA=%s, CGPA=%s, Status=%s, Backlogs=%d' % (hr[14], hr[15], hr[16], hr[17]))
    print('Active Backlogs:', hr[18])

# Also check recommendations and interventions for these students
print('\n\n=== RECOMMENDATIONS & INTERVENTIONS FOR HIGH RISK ===')
for hr in high_risk:
    cursor.execute('SELECT COUNT(*) FROM recommendations WHERE student_id = %s', (hr[0],))
    rec = cursor.fetchone()
    cursor.execute('SELECT COUNT(*) FROM interventions WHERE student_id = %s', (hr[0],))
    inv = cursor.fetchone()
    print('Student %d (%s): %d recommendations, %d interventions' % (hr[0], hr[1], rec[0], inv[0]))

cursor.close()
conn.close()