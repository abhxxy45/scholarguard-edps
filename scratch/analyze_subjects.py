import pymysql

conn = pymysql.connect(host='127.0.0.1', user='root', password='', database='edps')
cur = conn.cursor()
cur.execute('''
    SELECT c.course_code, sem.semester_number, s.id, s.subject_code, s.subject_name, s.category, s.credits, s.is_practical
    FROM subjects s
    JOIN semesters sem ON s.semester_id = sem.id
    JOIN courses c ON sem.course_id = c.id
    ORDER BY c.course_code, sem.semester_number, s.subject_code
''')
rows = cur.fetchall()
print(f'Total subjects in DB: {len(rows)}')
by_prog = {}
for r in rows:
    prog, sem, s_id, code, name, cat, cr, is_prac = r
    by_prog.setdefault(prog, {}).setdefault(sem, []).append({
        'id': s_id, 'code': code, 'name': name, 'category': cat, 'credits': cr, 'is_prac': is_prac
    })

for prog, sems in by_prog.items():
    print(f'\n=== PROGRAM: {prog} ===')
    for sem_num, subj_list in sorted(sems.items()):
        print(f'  Semester {sem_num} ({len(subj_list)} subjects):')
        for sub in subj_list:
            print(f'    [{sub["id"]}] {sub["code"]}: {sub["name"]} ({sub["category"]}, {sub["credits"]} cr)')
conn.close()
