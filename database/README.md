# EDPS Database Specification

## Overview
This directory contains SQL schema migration scripts and documentation for the **Early Dropout Prediction System (EDPS)**.

## Strict Isolation Policy
- **Target Database**: `edps`
- Under no circumstance should scripts in this directory connect to, alter, drop, or query any existing databases on this host (`scholarguard`, `smart_subscription_db`, `mysql`, `phpmyadmin`, `information_schema`, `test`).

## Database Connection Parameters (Local Development / XAMPP)
- **Host**: `localhost`
- **Port**: `3306`
- **Database**: `edps`
- **Username**: `root`
- **Password**: *(empty / standard XAMPP default)*
- **Charset**: `utf8mb4`
- **Collation**: `utf8mb4_unicode_ci`

## Schema Structure (`database/schema/01_edps_schema.sql`)
The Phase 2 schema encompasses 16 interconnected relational tables:

1. **Authentication & RBAC**:
   - `roles`: Role definitions (`ADMIN`, `FACULTY`, `STUDENT`).
   - `users`: User credentials, BCrypt password hash, role foreign key, and account status.
2. **Academic Hierarchy**:
   - `departments`: Academic departments (e.g. Computer Science, Information Technology).
   - `courses`: Degree programs offered by departments.
   - `semesters`: Academic terms per course and academic year.
   - `divisions`: Cohort divisions / classrooms per semester.
3. **Student Profiles & Socioeconomic Markers**:
   - `students`: Central student profile referencing user, department, course, semester, and division. Stores 10th/12th percentages, parental education, income, distance from college, and fee status.
4. **Academic Performance & Attendance**:
   - `subjects`: Curriculum courses mapped per semester.
   - `attendance_records`: Monthly lecture counts and attendance percentages.
   - `academic_assessments`: Continuous internal assessments, unit tests, and practicals.
   - `semester_results`: SGPA, CGPA, credits earned, and backlog history.
5. **Machine Learning Predictions**:
   - `ml_predictions`: Dropout probability, risk category (`LOW`, `MEDIUM`, `HIGH`), model version, and feature importance explanations.
6. **Recommendations**:
   - `recommendations`: Actionable guidance generated for at-risk students.
7. **Interventions**:
   - `interventions`: Counseling records, mentoring action plans, schedule dates, and recovery progress tracking connecting students and faculty.
8. **Notifications & Auditing**:
   - `notifications`: Alerts for high-risk flags, attendance warnings, and notices.
   - `audit_logs`: Activity and administrative transaction logs.
