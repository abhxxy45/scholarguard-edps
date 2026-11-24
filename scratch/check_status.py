import pymysql

conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps')
cur = conn.cursor()
cur.execute('SELECT DISTINCT status, count(*) FROM syllabuses GROUP BY status')
print('Statuses in syllabuses table:', cur.fetchall())

cur.execute("SELECT s.id, s.subject_code, s.subject_name, syl.id, syl.status FROM subjects s LEFT JOIN syllabuses syl ON s.id = syl.subject_id WHERE s.subject_code = 'AI101'")
print('AI101:', cur.fetchall())

conn.close()
