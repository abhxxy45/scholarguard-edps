import pymysql
conn = pymysql.connect(host='localhost', user='root', password='', database='edps')
cursor = conn.cursor()
cursor.execute('SELECT id, roll_number, first_name, last_name FROM students WHERE roll_number LIKE "AIML-A-%" LIMIT 10')
for row in cursor.fetchall():
    print(row)
cursor.close()
conn.close()