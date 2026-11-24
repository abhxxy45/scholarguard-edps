import os
import random
import datetime
import pymysql

# CRITICAL DATABASE ISOLATION: Connect ONLY to 'edps'
conn = pymysql.connect(
    host="localhost",
    user="root",
    password="",
    database="edps",
    cursorclass=pymysql.cursors.DictCursor
)

with conn.cursor() as cur:
    cur.execute("SELECT DATABASE()")
    active_db = cur.fetchone()["DATABASE()"]
    print("VERIFIED ACTIVE DATABASE:", active_db)
    assert active_db == "edps", f"FATAL: Attempted connection to non-edps database: {active_db}"

    # 1. Create faculty_subject_assignments table if not exists
    cur.execute("""
    CREATE TABLE IF NOT EXISTS `faculty_subject_assignments` (
      `id` bigint(20) NOT NULL AUTO_INCREMENT,
      `academic_year` varchar(30) DEFAULT '2026-2027',
      `created_at` datetime(6) DEFAULT NULL,
      `faculty_id_number` varchar(50) NOT NULL,
      `course_id` bigint(20) NOT NULL,
      `department_id` bigint(20) NOT NULL,
      `division_id` bigint(20) NOT NULL,
      `faculty_id` bigint(20) NOT NULL,
      `semester_id` bigint(20) NOT NULL,
      `subject_id` bigint(20) NOT NULL,
      PRIMARY KEY (`id`),
      UNIQUE KEY `uq_faculty_division_subject` (`faculty_id`,`division_id`,`subject_id`),
      KEY `FK_fsa_course` (`course_id`),
      KEY `FK_fsa_dept` (`department_id`),
      KEY `FK_fsa_div` (`division_id`),
      KEY `FK_fsa_sem` (`semester_id`),
      KEY `FK_fsa_subj` (`subject_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    """)

    # 2. Create student_attendance_sessions table if not exists
    cur.execute("""
    CREATE TABLE IF NOT EXISTS `student_attendance_sessions` (
      `id` bigint(20) NOT NULL AUTO_INCREMENT,
      `attendance_date` date NOT NULL,
      `recorded_at` datetime(6) DEFAULT NULL,
      `remarks` varchar(255) DEFAULT NULL,
      `session_slot` varchar(50) NOT NULL,
      `status` varchar(20) NOT NULL,
      `division_id` bigint(20) NOT NULL,
      `faculty_id` bigint(20) NOT NULL,
      `semester_id` bigint(20) NOT NULL,
      `student_id` bigint(20) NOT NULL,
      `subject_id` bigint(20) NOT NULL,
      PRIMARY KEY (`id`),
      UNIQUE KEY `uq_student_subject_date_slot` (`student_id`,`subject_id`,`attendance_date`,`session_slot`),
      KEY `idx_att_student_date` (`student_id`,`attendance_date`),
      KEY `idx_att_subject_div` (`subject_id`,`division_id`),
      KEY `idx_att_date_slot` (`attendance_date`,`session_slot`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    """)

    # 3. Create course_notes table if not exists
    cur.execute("""
    CREATE TABLE IF NOT EXISTS `course_notes` (
      `id` bigint(20) NOT NULL AUTO_INCREMENT,
      `content_type` varchar(100) NOT NULL DEFAULT 'application/pdf',
      `description` varchar(1000) DEFAULT NULL,
      `file_name` varchar(255) NOT NULL,
      `file_size` bigint(20) NOT NULL,
      `stored_file_name` varchar(255) NOT NULL,
      `title` varchar(200) NOT NULL,
      `uploaded_at` datetime(6) DEFAULT NULL,
      `course_id` bigint(20) NOT NULL,
      `division_id` bigint(20) NOT NULL,
      `faculty_id` bigint(20) NOT NULL,
      `semester_id` bigint(20) NOT NULL,
      `subject_id` bigint(20) NOT NULL,
      PRIMARY KEY (`id`),
      KEY `idx_cn_subject` (`subject_id`),
      KEY `idx_cn_faculty` (`faculty_id`),
      KEY `idx_cn_semester_course` (`course_id`,`semester_id`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    """)
    conn.commit()

    # 4. Map Faculty Subject Assignments
    print("\n--- SEEDING FACULTY SUBJECT ASSIGNMENTS ---")
    assignments_data = [
        # GROUP 1: IT-A (div 25, sem 9, course 2, dept 2) + AIML-A (div 27, sem 17, course 3, dept 5)
        {"f_user": 12, "f_id": "F001", "div": 25, "sem": 9, "course": 2, "dept": 2, "subj": 12}, # IT101 Programming Principles with C
        {"f_user": 12, "f_id": "F001", "div": 27, "sem": 17, "course": 3, "dept": 5, "subj": 16}, # AI101 Problem Solving with C

        {"f_user": 13, "f_id": "F002", "div": 25, "sem": 9, "course": 2, "dept": 2, "subj": 13}, # IT102 Database Management Systems
        {"f_user": 13, "f_id": "F002", "div": 27, "sem": 17, "course": 3, "dept": 5, "subj": 17}, # AI102 Database Management Systems

        {"f_user": 14, "f_id": "F003", "div": 25, "sem": 9, "course": 2, "dept": 2, "subj": 14}, # IT103 Digital Electronics
        {"f_user": 14, "f_id": "F003", "div": 27, "sem": 17, "course": 3, "dept": 5, "subj": 18}, # AI103 Introduction to Data Science

        {"f_user": 15, "f_id": "F004", "div": 25, "sem": 9, "course": 2, "dept": 2, "subj": 15}, # IT104 Numerical Methods
        {"f_user": 15, "f_id": "F004", "div": 27, "sem": 17, "course": 3, "dept": 5, "subj": 19}, # AI104 Logic and Discrete Mathematics

        # GROUP 2: IT-B (div 26, sem 9, course 2, dept 2) + CS-B (div 30, sem 1, course 1, dept 6)
        {"f_user": 16, "f_id": "F005", "div": 26, "sem": 9, "course": 2, "dept": 2, "subj": 12}, # IT101 Programming Principles with C
        {"f_user": 16, "f_id": "F005", "div": 30, "sem": 1, "course": 1, "dept": 6, "subj": 20}, # CS101 Programming with Python-I

        {"f_user": 17, "f_id": "F006", "div": 26, "sem": 9, "course": 2, "dept": 2, "subj": 13}, # IT102 Database Management Systems
        {"f_user": 17, "f_id": "F006", "div": 30, "sem": 1, "course": 1, "dept": 6, "subj": 21}, # CS102 Computer Organization & Design

        {"f_user": 18, "f_id": "F007", "div": 26, "sem": 9, "course": 2, "dept": 2, "subj": 14}, # IT103 Digital Electronics
        {"f_user": 18, "f_id": "F007", "div": 30, "sem": 1, "course": 1, "dept": 6, "subj": 22}, # CS103 Database Management Systems

        {"f_user": 19, "f_id": "F008", "div": 26, "sem": 9, "course": 2, "dept": 2, "subj": 15}, # IT104 Numerical Methods
        {"f_user": 19, "f_id": "F008", "div": 30, "sem": 1, "course": 1, "dept": 6, "subj": 23}, # CS104 Software Engineering

        # GROUP 3: AIML-B (div 28, sem 17, course 3, dept 5) + CS-A (div 29, sem 1, course 1, dept 6)
        {"f_user": 20, "f_id": "F009", "div": 28, "sem": 17, "course": 3, "dept": 5, "subj": 16}, # AI101 Problem Solving with C
        {"f_user": 20, "f_id": "F009", "div": 29, "sem": 1, "course": 1, "dept": 6, "subj": 20}, # CS101 Programming with Python-I

        {"f_user": 21, "f_id": "F010", "div": 28, "sem": 17, "course": 3, "dept": 5, "subj": 17}, # AI102 Database Management Systems
        {"f_user": 21, "f_id": "F010", "div": 29, "sem": 1, "course": 1, "dept": 6, "subj": 21}, # CS102 Computer Organization & Design

        {"f_user": 22, "f_id": "F011", "div": 28, "sem": 17, "course": 3, "dept": 5, "subj": 18}, # AI103 Introduction to Data Science
        {"f_user": 22, "f_id": "F011", "div": 29, "sem": 1, "course": 1, "dept": 6, "subj": 22}, # CS103 Database Management Systems

        {"f_user": 23, "f_id": "F012", "div": 28, "sem": 17, "course": 3, "dept": 5, "subj": 19}, # AI104 Logic and Discrete Mathematics
        {"f_user": 23, "f_id": "F012", "div": 29, "sem": 1, "course": 1, "dept": 6, "subj": 23}, # CS104 Software Engineering
    ]

    for item in assignments_data:
        cur.execute("""
            INSERT IGNORE INTO faculty_subject_assignments
            (academic_year, created_at, faculty_id_number, course_id, department_id, division_id, faculty_id, semester_id, subject_id)
            VALUES ('2026-2027', NOW(), %s, %s, %s, %s, %s, %s, %s)
        """, (item["f_id"], item["course"], item["dept"], item["div"], item["f_user"], item["sem"], item["subj"]))
    conn.commit()
    print(f"Inserted/updated {len(assignments_data)} faculty subject assignments.")

    # 5. Check existing student_attendance_sessions
    cur.execute("SELECT COUNT(*) as cnt FROM student_attendance_sessions")
    existing_sessions = cur.fetchone()["cnt"]
    print(f"Existing student attendance session records: {existing_sessions}")

    if existing_sessions == 0:
        print("\n--- SEEDING REALISTIC LECTURE ATTENDANCE SESSIONS ---")
        # Dates: across past 4 weeks (12 lecture days)
        base_date = datetime.date(2026, 9, 1)
        dates = [base_date + datetime.timedelta(days=i) for i in range(25) if (base_date + datetime.timedelta(days=i)).weekday() < 5][:14]
        time_slots = ["09:00 - 10:00", "10:15 - 11:15", "11:30 - 12:30", "13:30 - 14:30"]

        session_count = 0
        for item in assignments_data:
            div_id = item["div"]
            sem_id = item["sem"]
            subj_id = item["subj"]
            f_user_id = item["f_user"]

            # Get students in this division
            cur.execute("SELECT id, tenth_percentage, fee_status FROM students WHERE division_id = %s", (div_id,))
            div_students = cur.fetchall()

            slot = time_slots[(item["subj"] % len(time_slots))]

            # For each date
            for d in dates:
                for st in div_students:
                    # Realistic status based on student risk propensity
                    # Low risk (high 10th %) usually Present; partial fee/backlogs have higher absent/late rate
                    rand_val = random.random()
                    tenth = float(st.get("tenth_percentage") or 70.0)
                    if tenth >= 75:
                        status = "PRESENT" if rand_val < 0.88 else ("LATE" if rand_val < 0.95 else "ABSENT")
                    elif tenth >= 60:
                        status = "PRESENT" if rand_val < 0.72 else ("LATE" if rand_val < 0.82 else "ABSENT")
                    else:
                        status = "PRESENT" if rand_val < 0.52 else ("LATE" if rand_val < 0.65 else "ABSENT")

                    remarks = "Regular attendance" if status == "PRESENT" else ("Late by 10 mins" if status == "LATE" else "Unexcused absence")

                    cur.execute("""
                        INSERT IGNORE INTO student_attendance_sessions
                        (attendance_date, recorded_at, remarks, session_slot, status, division_id, faculty_id, semester_id, student_id, subject_id)
                        VALUES (%s, NOW(), %s, %s, %s, %s, %s, %s, %s, %s)
                    """, (d, remarks, slot, status, div_id, f_user_id, sem_id, st["id"], subj_id))
                    session_count += 1

        conn.commit()
        print(f"Generated {session_count} lecture attendance session records.")

    # 6. Ensure uploads/notes directory exists and seed 2 sample PDF notes
    notes_dir = os.path.join(os.getcwd(), "uploads", "notes")
    os.makedirs(notes_dir, exist_ok=True)

    # Create a valid minimalist PDF file
    sample_pdf_path = os.path.join(notes_dir, "sample_unit1_notes.pdf")
    if not os.path.exists(sample_pdf_path):
        # Minimal valid PDF binary
        pdf_bytes = (
            b"%PDF-1.4\n"
            b"1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
            b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
            b"3 0 obj<</Type/Page/MediaBox[0 0 612 792]/Parent 2 0 R/Resources<<>>/Contents 4 0 R>>endobj\n"
            b"4 0 obj<</Length 51>>stream\n"
            b"BT /F1 12 Tf 72 712 Td (EDPS Course Notes: Unit 1 Lecture Handout) Tj ET\n"
            b"endstream\n"
            b"endobj\n"
            b"xref\n"
            b"0 5\n"
            b"0000000000 65535 f\n"
            b"0000000009 00000 n\n"
            b"0000000058 00000 n\n"
            b"0000000115 00000 n\n"
            b"0000000216 00000 n\n"
            b"trailer<</Size 5/Root 1 0 R>>\n"
            b"startxref\n"
            b"317\n"
            b"%%EOF\n"
        )
        with open(sample_pdf_path, "wb") as f:
            f.write(pdf_bytes)

    cur.execute("SELECT COUNT(*) as cnt FROM course_notes")
    notes_count = cur.fetchone()["cnt"]
    if notes_count == 0:
        # Seed note 1 for F001 (Dr. Rajesh Iyer) for IT101 in IT-A
        cur.execute("""
            INSERT INTO course_notes
            (content_type, description, file_name, file_size, stored_file_name, title, uploaded_at, course_id, division_id, faculty_id, semester_id, subject_id)
            VALUES ('application/pdf', 'Fundamental C syntax, control structures, and pointers handout',
                    'IT101_Unit1_Introduction_to_C.pdf', 380, 'sample_unit1_notes.pdf', 'Unit 1: Programming Principles with C - Course Notes', NOW(),
                    2, 25, 12, 9, 12)
        """)

        # Seed note 2 for F001 for AI101 in AIML-A
        cur.execute("""
            INSERT INTO course_notes
            (content_type, description, file_name, file_size, stored_file_name, title, uploaded_at, course_id, division_id, faculty_id, semester_id, subject_id)
            VALUES ('application/pdf', 'Problem solving paradigms, flowcharting, and algorithmic design handout',
                    'AI101_Unit1_Problem_Solving_C.pdf', 380, 'sample_unit1_notes.pdf', 'Unit 1: Problem Solving with C - Lecture Notes', NOW(),
                    3, 27, 12, 17, 16)
        """)
        conn.commit()
        print("Seeded 2 sample course notes.")

    # 7. Final Verification of edps database counts
    print("\n--- FINAL COUNTS VERIFICATION IN EDPS ---")
    for tbl in ["faculty_assignments", "faculty_subject_assignments", "student_attendance_sessions", "course_notes", "attendance_records"]:
        cur.execute(f"SELECT COUNT(*) as cnt FROM `{tbl}`")
        print(f"  {tbl}: {cur.fetchone()['cnt']}")

conn.close()
print("\n[OK] Database seed completed safely and verified exclusively against 'edps'!")
