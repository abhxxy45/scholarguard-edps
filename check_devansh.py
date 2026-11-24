import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()
cursor.execute('SELECT s.id, s.roll_number, s.first_name, s.last_name, a.id, a.subject_id, a.assessment_type, a.obtained_marks, a.max_marks, a.is_passed FROM students s LEFT JOIN academic_assessments a ON s.id = a.student_id WHERE s.roll_number = "AIML-A-01"')
for row in cursor.fetchall():
    print(row)
cursor.close()
conn.close()