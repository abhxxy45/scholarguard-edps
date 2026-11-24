import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()

# Check backlog records for student 63
cursor.execute('''
SELECT br.id, br.student_id, br.subject_id, br.semester_id, br.backlog_status, br.exam_session, br.attempts_count
FROM backlog_records br
WHERE br.student_id = 63
''')
print("Backlog records for student 63:")
for row in cursor.fetchall():
    print(row)

# Check backlog status enum values
cursor.execute('SELECT DISTINCT backlog_status FROM backlog_records')
print("\nDistinct backlog_status values:")
for row in cursor.fetchall():
    print(row)

# Check student 63 fee status
cursor.execute('SELECT id, fee_status, fee_pending_amount FROM students WHERE id = 63')
print("\nStudent 63 fee info:")
for row in cursor.fetchall():
    print(row)

# Check ML prediction for student 63
cursor.execute('SELECT id, student_id, dropout_probability, risk_category, prediction_status FROM ml_predictions WHERE student_id = 63 ORDER BY prediction_date DESC LIMIT 1')
print("\nLatest prediction for student 63:")
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()