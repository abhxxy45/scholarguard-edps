# Prisma Database Inspection Guide for EDPS

## Overview

This guide documents how to use Prisma Studio to visually inspect the existing EDPS MySQL database. Prisma Studio provides a browser-based interface to view tables, records, and relationships without modifying the database schema or data.

**Important**: Prisma is used **only as an inspection tool**. The EDPS application continues to use Spring Boot Hibernate/JPA as its primary database layer. No migrations, schema changes, or data modifications should be performed through Prisma.

---

## Prerequisites

- Node.js 18+ installed
- MySQL server running with the `edps` database
- Spring Boot backend running (optional, but recommended for context)

---

## Installation & Setup

### 1. Navigate to Prisma Tooling Directory

```bash
cd database/prisma-tools
```

### 2. Install Dependencies

```bash
npm install
```

This installs:
- `prisma` (CLI) v5.22.0
- `@prisma/client` v5.22.0

### 3. Configure Environment Variables

Copy the example environment file and configure your database connection:

```bash
cp .env.example .env
```

Edit `.env` with your actual database credentials:

```env
# MySQL Connection String for the existing 'edps' database
# Format: mysql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_URL="mysql://root:your_password@localhost:3306/edps?connection_limit=5&socket_timeout=30"
```

**Default credentials** (matching Spring Boot `application.properties`):
- Host: `localhost`
- Port: `3306`
- Database: `edps`
- Username: `root`
- Password: (empty by default, or set via `DB_PASSWORD` env var)

> ⚠️ **Security**: Never commit `.env` files to Git. The `.gitignore` in `database/prisma-tools/` excludes them.

---

## Database Introspection

Before launching Studio, introspect the existing database to generate Prisma models:

```bash
npm run db:pull
```

This command:
1. Connects to the existing `edps` MySQL database
2. Reads all tables, columns, indexes, foreign keys, and constraints
3. Generates/updates `prisma/schema.prisma` with 26 Prisma models

### Discovered Tables (26 models)

| Model | Description |
|-------|-------------|
| `academic_assessments` | Student assessment records |
| `attendance_records` | Monthly attendance summaries |
| `audit_logs` | System audit trail |
| `backlog_records` | Student backlog tracking |
| `classroom_attendance_sessions` | Live classroom attendance sessions |
| `course_notes` | Faculty uploaded course materials |
| `courses` | Academic programs (B.Tech, M.Tech, etc.) |
| `departments` | Academic departments |
| `divisions` | Class divisions within semesters |
| `faculty_assignments` | Faculty teaching assignments |
| `faculty_subject_assignments` | Faculty-subject-division mappings |
| `interventions` | Faculty interventions for at-risk students |
| `ml_predictions` | ML model dropout predictions |
| `notifications` | User notifications |
| `recommendations` | ML-generated recommendations |
| `roles` | User roles (ADMIN, FACULTY, STUDENT) |
| `semester_results` | Semester-wise SGPA/CGPA results |
| `semesters` | Academic semesters |
| `student_attendance_sessions` | Individual student attendance records |
| `students` | Student profiles |
| `subjects` | Course subjects |
| `syllabus_topics` | Syllabus topic breakdown |
| `syllabus_units` | Syllabus units |
| `syllabuses` | Complete syllabus documents |
| `system_initialization_log` | System startup logs |
| `users` | User accounts (authentication) |

---

## Launching Prisma Studio

### Option 1: From Prisma Tooling Directory

```bash
cd database/prisma-tools
npm run db:studio
```

### Option 2: From Project Root (if root package.json exists)

```bash
npm run db:studio
```

### Expected Output

```
Prisma Studio is up on http://localhost:5555
```

Open your browser to **http://localhost:5555** to access the visual database interface.

---

## Using Prisma Studio

### Navigation

- **Left sidebar**: Lists all 26 tables (models)
- **Main view**: Displays table data in a spreadsheet-like grid
- **Top bar**: Search, filter, and pagination controls

### Inspecting Key Tables

#### Students
- View all student records with enrollment numbers, roll numbers, department, course, division
- Check `fee_status`, `current_semester_id`, academic percentages
- Foreign key links to `departments`, `courses`, `divisions`, `users`

#### Faculty
- Found in `users` table (filter by `role_id` for FACULTY role)
- `faculty_assignments` and `faculty_subject_assignments` show teaching loads

#### Attendance
- `attendance_records`: Monthly aggregated attendance per student/subject/semester
- `student_attendance_sessions`: Individual session records with GPS/verification data
- `classroom_attendance_sessions`: Faculty-created attendance sessions

#### Academic Performance
- `academic_assessments`: Individual assessment scores
- `semester_results`: SGPA, CGPA, backlog counts per semester
- `backlog_records`: Pending/cleared backlogs with attempts

#### ML & Interventions
- `ml_predictions`: Dropout probability, risk category, model version
- `interventions`: Faculty actions for at-risk students
- `recommendations`: Automated recommendations linked to predictions

### Features

- **Sorting**: Click column headers
- **Filtering**: Use the filter icon on each column
- **Search**: Global search across all columns
- **Pagination**: Navigate large datasets
- **Relationships**: Click foreign key values to navigate to related records
- **Row count**: Shows total records per table

---

## Stopping Prisma Studio

Press `Ctrl+C` in the terminal where Studio is running.

---

## Database Safety Precautions

### ❌ DO NOT
- Run `prisma migrate dev`, `prisma migrate deploy`, or `prisma db push`
- Run `prisma migrate reset` (destroys data)
- Modify data through Studio (edit/delete records)
- Change the Prisma schema to add/remove tables or columns
- Commit generated Prisma migrations to Git

### ✅ DO
- Use `npm run db:pull` to refresh schema from database
- Use Studio for **read-only** inspection
- Keep Spring Boot Hibernate/JPA (`spring.jpa.hibernate.ddl-auto=update`) as the authoritative schema manager
- Treat Prisma as a **developer tool only**, not part of the application runtime

---

## Troubleshooting

### Connection Refused / Access Denied
- Verify MySQL is running: `mysql -u root -p -e "SHOW DATABASES;"`
- Check `.env` has correct credentials
- Ensure database `edps` exists
- Verify user has SELECT privileges on `edps.*`

### Prisma Studio Won't Start
- Check port 5555 is free: `netstat -an | findstr 5555`
- Kill existing process: `npx kill-port 5555`
- Ensure Node.js 18+ is installed

### Schema Out of Date
Run `npm run db:pull` to re-introspect after Spring Boot schema changes.

### Large Tables Load Slowly
- Use filters to reduce result set
- Prisma Studio paginates automatically (default 100 rows)

---

## Verification Checklist

After setup, verify:

- [ ] `npm run db:pull` completes without errors (26 models introspected)
- [ ] `npm run db:generate` completes (Prisma Client generated)
- [ ] `npm run db:studio` starts on http://localhost:5555
- [ ] All 26 tables visible in Studio sidebar
- [ ] Key tables have data: `students`, `users`, `attendance_records`, `semester_results`, `ml_predictions`, `recommendations`, `interventions`, `academic_assessments`
- [ ] Row counts match expectations (no data loss)
- [ ] Spring Boot backend starts successfully on port 8081
- [ ] Frontend builds successfully (`npm run build` in `frontend/`)
- [ ] No database schema or data modifications occurred

---

## Project Structure

```
database/
└── prisma-tools/
    ├── package.json          # Prisma tooling dependencies & scripts
    ├── .gitignore            # Excludes node_modules, .env, migrations
    ├── .env.example          # Template for database credentials
    ├── .env                  # Actual credentials (gitignored)
    └── prisma/
        └── schema.prisma     # Generated from introspection (26 models)
```

---

## Version Information

- **Prisma CLI**: 5.22.0
- **Prisma Client**: 5.22.0
- **Database**: MySQL 8.x
- **Database Name**: edps
- **Tables Introspected**: 26

---

## Support

For issues with Prisma Studio, refer to [Prisma Documentation](https://www.prisma.io/docs/studio).
For EDPS application issues, refer to the main project documentation.