import pymysql

DB_CONFIG = {
    'host': '127.0.0.1',
    'user': 'root',
    'password': '',
    'database': 'edps',
    'port': 3306
}

def run_seed_fail_students():
    print("=== ADDING FAIL SEMESTER RESULTS FOR DEMO STUDENTS ===")
    conn = pymysql.connect(**DB_CONFIG)
    c = conn.cursor()

    # Get students with failed assessments and their details
    c.execute('''
        SELECT s.id, s.roll_number, s.first_name, s.last_name, s.division_id,
               COUNT(a.id) as total_assessments,
               SUM(CASE WHEN a.is_passed = 0 THEN 1 ELSE 0 END) as failed_assessments,
               sr.result_status, sr.backlogs_count, sr.sgpa
        FROM students s
        LEFT JOIN academic_assessments a ON s.id = a.student_id
        LEFT JOIN semester_results sr ON s.id = sr.student_id AND sr.semester_id = s.current_semester_id
        GROUP BY s.id, s.roll_number, s.first_name, s.last_name, s.division_id, sr.result_status, sr.backlogs_count, sr.sgpa
        HAVING failed_assessments > 0
        ORDER BY failed_assessments DESC, sgpa ASC
    ''')
    students_with_failures = c.fetchall()
    
    print(f"\nFound {len(students_with_failures)} students with failed assessments:")
    for row in students_with_failures:
        print(f"  Student {row[0]} ({row[1]}): {row[2]} {row[3]} - {row[5]} total, {row[6]} failed, status={row[7]}, backlogs={row[8]}, SGPA={row[9]}")

    # Select students to upgrade to FAIL status
    fail_candidates = [row for row in students_with_failures if row[6] >= 4]
    
    selected = []
    divisions_used = set()
    for row in fail_candidates:
        if len(selected) >= 8:
            break
        c.execute('SELECT division_name FROM divisions WHERE id = %s', (row[4],))
        div = c.fetchone()
        div_name = div[0] if div else 'UNKNOWN'
        if div_name not in divisions_used or len(selected) < 4:
            selected.append((row[0], row[1], row[2], row[3], row[8], row[9], div_name))
            divisions_used.add(div_name)
    
    print(f"\nSelected {len(selected)} students for FAIL semester result:")
    for s in selected:
        print(f"  Student {s[0]} ({s[1]}): {s[2]} {s[3]} - Div {s[6]} - backlogs={s[4]}, SGPA={s[5]}")

    now_str = "2026-11-02 22:30:00"

    for student_id, roll, fn, ln, backlogs_count, sgpa, div_name in selected:
        print(f"\n  Processing Student {student_id} ({roll})...")
        
        c.execute('SELECT current_semester_id FROM students WHERE id = %s', (student_id,))
        sem_row = c.fetchone()
        sem_id = sem_row[0] if sem_row else None
        
        if not sem_id:
            print(f"    Skipping - no current semester")
            continue

        c.execute('SELECT id, result_status FROM semester_results WHERE student_id = %s AND semester_id = %s', (student_id, sem_id))
        sr = c.fetchone()
        
        if sr:
            sr_id, current_status = sr
            if current_status == 'FAIL':
                print(f"    Already FAIL - skipping")
                continue
            new_backlogs = backlogs_count + 2
            c.execute('''
                UPDATE semester_results 
                SET result_status = 'FAIL', 
                    backlogs_count = %s,
                    backlog_subjects = %s,
                    sgpa = %s,
                    cgpa = %s
                WHERE id = %s
            ''', (new_backlogs, f"{new_backlogs} subject(s) - DEMO FAIL", float(max(2.0, float(sgpa) - 2.0)), float(max(2.0, float(sgpa) - 1.5)), sr_id))
            print(f"    Updated semester result: {current_status} -> FAIL, backlogs: {backlogs_count} -> {new_backlogs}")
        else:
            c.execute('''
                INSERT INTO semester_results 
                (student_id, semester_id, sgpa, cgpa, total_credits_earned, backlogs_count, backlog_subjects, result_status, declared_date, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, 'FAIL', '2026-11-01', %s)
            ''', (student_id, sem_id, float(max(2.0, float(sgpa) - 2.0)), float(max(2.0, float(sgpa) - 1.5)), max(0, 14 - (backlogs_count + 2) * 3), backlogs_count + 2, f"{backlogs_count + 2} subject(s) - DEMO FAIL", now_str))
            print(f"    Inserted new FAIL semester result")

        c.execute('SELECT id, subject_code FROM subjects WHERE semester_id = %s', (sem_id,))
        subjects = c.fetchall()
        
        for subj_id, subj_code in subjects[:3]:
            for atype, aname, max_marks, pass_threshold in [
                ('INTERNAL_EXAM', f'Internal Exam - {subj_code}', 20.0, 8.0),
                ('UNIT_TEST', f'Unit Test 1 - {subj_code}', 25.0, 10.0),
            ]:
                c.execute('''
                    SELECT id FROM academic_assessments 
                    WHERE student_id = %s AND subject_id = %s AND assessment_type = %s
                ''', (student_id, subj_id, atype))
                existing = c.fetchone()
                
                if existing:
                    fail_marks = round(max_marks * 0.25, 2)
                    c.execute('''
                        UPDATE academic_assessments 
                        SET obtained_marks = %s, is_passed = 0, recorded_at = %s
                        WHERE id = %s
                    ''', (fail_marks, now_str, existing[0]))
                    print(f"    Updated {atype} for {subj_code}: FAIL ({fail_marks}/{max_marks})")
                else:
                    fail_marks = round(max_marks * 0.25, 2)
                    c.execute('''
                        INSERT INTO academic_assessments 
                        (student_id, subject_id, semester_id, assessment_type, assessment_name, max_marks, obtained_marks, is_passed, recorded_at, submission_status, submission_date)
                        VALUES (%s, %s, %s, %s, %s, %s, %s, 0, %s, 'SUBMITTED', '2026-10-15')
                    ''', (student_id, subj_id, sem_id, atype, aname, max_marks, fail_marks, now_str, now_str))
                    print(f"    Inserted FAIL {atype} for {subj_code}: {fail_marks}/{max_marks}")

        c.execute('DELETE FROM backlog_records WHERE student_id = %s AND semester_id = %s', (student_id, sem_id))
        for subj_id, subj_code in subjects[:backlogs_count + 2]:
            c.execute('''
                INSERT INTO backlog_records 
                (student_id, subject_id, semester_id, backlog_status, exam_session, attempts_count, remarks, created_at, updated_at)
                VALUES (%s, %s, %s, 'ACTIVE', 'Winter 2026', 1, 'DEMO FAIL - Remedial exam required', %s, %s)
            ''', (student_id, subj_id, sem_id, now_str, now_str))

    conn.commit()
    
    print("\n=== VERIFICATION ===")
    c.execute('SELECT result_status, COUNT(*) FROM semester_results GROUP BY result_status')
    print("Semester result statuses:")
    for row in c.fetchall():
        print(f"  {row[0]}: {row[1]}")

    c.execute('''
        SELECT s.id, s.roll_number, sr.result_status, sr.backlogs_count, sr.sgpa,
               COUNT(a.id) as total_assessments,
               SUM(CASE WHEN a.is_passed = 0 THEN 1 ELSE 0 END) as failed_assessments
        FROM students s
        JOIN semester_results sr ON s.id = sr.student_id
        LEFT JOIN academic_assessments a ON s.id = a.student_id
        WHERE sr.result_status = 'FAIL'
        GROUP BY s.id, s.roll_number, sr.result_status, sr.backlogs_count, sr.sgpa
    ''')
    print("\nFAIL students details:")
    for row in c.fetchall():
        print(f"  Student {row[0]} ({row[1]}): {row[2]}, backlogs={row[3]}, SGPA={row[4]}, assessments={row[5]}, failed={row[6]}")

    c.close()
    conn.close()
    print("\n=== COMPLETED ===")

if __name__ == '__main__':
    run_seed_fail_students()