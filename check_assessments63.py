import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()

# Check academic assessments for student 63 by type
cursor.execute('''
SELECT a.id, a.student_id, a.subject_id, a.assessment_type, a.assessment_name, a.max_marks, a.obtained_marks, a.is_passed
FROM academic_assessments a
WHERE a.student_id = 63
ORDER BY a.assessment_type, a.subject_id
''')
print("Assessments for student 63:")
for row in cursor.fetchall():
    pct = float(row[6]) * 100 / float(row[5]) if float(row[5]) > 0 else 0
    print(f"  {row[3]}: {row[4]} - {row[6]}/{row[5]} = {pct:.1f}% {'PASS' if row[7] else 'FAIL'}")

# Calculate averages by type
cursor.execute('''
SELECT a.assessment_type, AVG(a.obtained_marks * 100 / a.max_marks) as avg_pct
FROM academic_assessments a
WHERE a.student_id = 63
GROUP BY a.assessment_type
''')
print("\nAverage percentages by assessment type for student 63:")
for row in cursor.fetchall():
    print(f"  {row[0]}: {row[1]:.1f}%")

cursor.close()
conn.close()