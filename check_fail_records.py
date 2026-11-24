import pymysql
conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps', port=3306)
cursor = conn.cursor()

# Check semester results with FAIL status
cursor.execute('SELECT COUNT(*) FROM semester_results WHERE result_status = "FAIL"')
print('FAIL semester results:', cursor.fetchone()[0])

# Check all result statuses
cursor.execute('SELECT result_status, COUNT(*) FROM semester_results GROUP BY result_status')
print('All result statuses:')
for row in cursor.fetchall():
    print(f'  {row[0]}: {row[1]}')

# Check students with any failed assessments
cursor.execute('''
    SELECT s.id, s.roll_number, COUNT(*) as failed_count
    FROM students s
    JOIN academic_assessments a ON s.id = a.student_id
    WHERE a.is_passed = 0
    GROUP BY s.id, s.roll_number
    ORDER BY failed_count DESC
    LIMIT 20
''')
print('Students with failed assessments:')
for row in cursor.fetchall():
    print(f'  Student {row[0]} ({row[1]}): {row[2]} failed assessments')

# Check assessment is_passed distribution
cursor.execute('SELECT is_passed, COUNT(*) FROM academic_assessments GROUP BY is_passed')
print('Assessment pass/fail distribution:')
for row in cursor.fetchall():
    print(f'  is_passed={row[0]}: {row[1]}')

cursor.close()
conn.close()