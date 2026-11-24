import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()

# Check faculty assignments for Dr. Rajesh Iyer
cursor.execute('''
SELECT u.id, u.full_name, u.username, fa.id, fa.division_id, fa.course_id, fa.semester_id, d.division_name, c.course_name, s.semester_number
FROM users u
JOIN faculty_assignments fa ON u.id = fa.faculty_id
JOIN divisions d ON fa.division_id = d.id
JOIN courses c ON fa.course_id = c.id
JOIN semesters s ON fa.semester_id = s.id
WHERE u.full_name LIKE "%Rajesh%"
''')
for row in cursor.fetchall():
    print("Faculty assignment:", row)

# Check students in AIML-A division
cursor.execute('''
SELECT s.id, s.roll_number, s.first_name, s.last_name, s.division_id, d.division_name
FROM students s
JOIN divisions d ON s.division_id = d.id
WHERE d.division_name = "AIML-A"
''')
print("\nStudents in AIML-A division:")
for row in cursor.fetchall():
    print(row)

cursor.close()
conn.close()