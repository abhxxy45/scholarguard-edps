# Early Dropout Prediction System (EDPS) - System Architecture

## Architecture Overview

EDPS is organized as a decoupled, multi-tier system engineered for scalability, maintainability, and data security.

```
+-------------------------------------------------------------------------+
|                         React.js Frontend (SPA)                         |
|   Tailwind CSS  |  Bootstrap Grid  |  Axios Client  |  Chart.js Visuals |
+-------------------------------------------------------------------------+
                                     |
                                     | HTTP / REST API (JSON)
                                     v
+-------------------------------------------------------------------------+
|                        Spring Boot 2.7.18 Backend                       |
|   Spring MVC REST Controllers   |   Spring Security (Role-Based RBAC)   |
|   Service Layer Validation      |   Spring Data JPA & Hibernate ORM     |
+-------------------------------------------------------------------------+
             |                                             |
             | JDBC (Port 3306)                            | Subsystem / REST Bridge
             v                                             v
+-----------------------------+               +---------------------------+
|    MySQL Database (`edps`)  |               |  Python ML Subsystem      |
|  Strictly Isolated Schema   |               |  Scikit-Learn Classifier  |
|  UTF8mb4 Charset            |               |  Feature Engineering      |
+-----------------------------+               |  Joblib Model Pipeline    |
                                              +---------------------------+
```

---

## Database Layer Overview

The EDPS database is built upon a normalized relational schema (`edps`) running on MySQL (port 3306) with UTF-8 (`utf8mb4`) character encoding. The schema decomposes into 9 functional areas across 16 interconnected relational entities.

### Schema Blueprint & Entity Relationships

```
+-------------------+       +-------------------+       +-------------------+
|    departments    |<------|      courses      |<------|     semesters     |
+-------------------+  1:N  +-------------------+  1:N  +-------------------+
                                                              |       |
                                                       1:N    |       | 1:N
                                           +------------------+       +------------------+
                                           |                                             |
                                           v                                             v
+-------------------+       +-------------------+       +-------------------+     +-------------------+
|       users       |       |     divisions     |       |     subjects      |     |  semester_results |
+-------------------+       +-------------------+       +-------------------+     +-------------------+
  |               ^                   ^                           ^                         ^
  | 1:1           | 1:N (faculty)     | 1:N                       | 1:N                     |
  v               |                   |                           |                         |
+-------------------+-----------------+                           |                         |
|     students      |---------------------------------------------+-------------------------+
+-------------------+
  |           |
  | 1:N       | 1:N
  v           v
+--------------------+      +--------------------+
| attendance_records |      |academic_assessments|
+--------------------+      +--------------------+
  |
  | Aggregated Features
  v
+--------------------+ 1:N  +--------------------+
|   ml_predictions   |----->|  recommendations   |
+--------------------+      +--------------------+
  |
  | 1:N
  v
+--------------------+
|   interventions    |<--- [users (faculty_id)]
+--------------------+
```

---

## Major Entities & Data Dictionary

### 1. User & Authentication Layer
- **`Role` (`roles`)**: Holds immutable system roles (`ADMIN`, `FACULTY`, `STUDENT`).
- **`User` (`users`)**: Represents authenticated system actors. Stores login credentials (`username`, `email`), salted/hashed passwords (`password_hash`), account status (`ACTIVE`, `INACTIVE`, `SUSPENDED`, `LOCKED`), and last login timestamps. Each user has a mandatory foreign key reference to `Role`.

### 2. Academic Hierarchy
- **`Department` (`departments`)**: Academic faculties/divisions within the institution (e.g., Computer Engineering, Information Technology).
- **`Course` (`courses`)**: Degree programs belonging to a department (e.g., B.Tech Computer Science). Defines program duration and total semester count.
- **`Semester` (`semesters`)**: Specific academic terms tied to a course and academic calendar year (e.g., Semester 4, 2026-2027, Term ODD).
- **`Division` (`divisions`)**: Classroom cohorts within a semester (e.g., Division A, Division B).

### 3. Student Profile & Socioeconomic Risk Factors
- **`Student` (`students`)**: The core profile entity aggregating identity, demographics, and dropout indicators:
  - Identity: `enrollment_number`, `roll_number`, `first_name`, `last_name`, `gender`, `date_of_birth`, `admission_date`, `contact_number`, `address`.
  - Academic References: Links to `Department`, `Course`, `Semester`, and `Division`. Optional 1-to-1 link to `User` for self-service portal login.
  - Socioeconomic & Predictive Features: Prior percentages (`tenth_percentage`, `twelfth_percentage`), parental education (`father_education`, `mother_education`), parental occupations, annual household income (`family_annual_income`), transit distance (`distance_from_college_km`), fee compliance status (`fee_status`, `fee_pending_amount`), and extracurricular involvement.

### 4. Academic Performance & Continuous Evaluation
- **`Subject` (`subjects`)**: Curricular modules registered for a specific semester.
- **`AttendanceRecord` (`attendance_records`)**: Periodic (monthly) attendance metrics tracking total lectures, attended lectures, and computed percentage per student, subject, and semester.
- **`AcademicAssessment` (`academic_assessments`)**: Granular evaluation records covering unit tests, mid-semester exams, practicals, and assignment submissions with maximum marks, obtained marks, and passing indicators.
- **`SemesterResult` (`semester_results`)**: End-of-semester milestone achievements: SGPA, cumulative CGPA, earned credits, backlog count, and result classification (`PASS`, `FAIL`, `ATKT`).

### 5. Machine Learning Prediction Engine
- **`MLPrediction` (`ml_predictions`)**: Historical logs of dropout risk scores generated by the Scikit-learn inference pipeline:
  - `dropout_probability`: KNN neighbor-vote classification score (0.0000 - 1.0000); this is not a calibrated probability.
  - `risk_category`: Discrete risk categorization (`LOW`, `MEDIUM`, `HIGH`).
  - `model_version`: Tracks algorithm lineage and artifact version (e.g. `v1.0.0-K-NearestNeighbors`).
  - `prediction_status`: Lifecycle status (`ACTIVE`, `CONFIRMED`, `REVIEWED`, `DISMISSED`).
  - `feature_importance_json`: Serialized JSON array attributing the top predictive drivers (e.g., attendance deficit, SGPA drop, fee arrears).

### 6. Automated Recommendations
- **`Recommendation` (`recommendations`)**: Targeted guidance generated when elevated risk is identified.
  - Linked to both `Student` and optionally `MLPrediction`.
  - Types: `ACADEMIC_GUIDANCE`, `COUNSELING_SUGGESTION`, `ATTENDANCE_IMPROVEMENT`, `STUDY_RECOMMENDATION`, `PERFORMANCE_IMPROVEMENT`.
  - Status: `PENDING`, `APPLIED`, `DISMISSED`.

### 7. Counselor & Faculty Intervention Tracking
- **`Intervention` (`interventions`)**: Structured case management tracking actionable steps taken by educators to assist vulnerable students:
  - Associated Entities: `Student` (target), `User` (`faculty_id`), and optionally `MLPrediction`.
  - Type: `COUNSELING`, `ACADEMIC_MENTORING`, `ATTENDANCE_PLAN`, `PARENT_MEETING`, `FINANCIAL_ASSISTANCE`, `ACTION_PLAN`.
  - Execution Schedule: `scheduled_date`, `conducted_date`.
  - Status: `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.
  - Outcome Tracking: `improvement_status` (`SIGNIFICANT_IMPROVEMENT`, `MODERATE_IMPROVEMENT`, `NO_CHANGE`, `FURTHER_DETERIORATION`, `PENDING_EVALUATION`), alongside qualitative `faculty_remarks`.

### 8. Notifications & Alerts
- **`Notification` (`notifications`)**: In-app and system communication channel.
  - Recipient: `users.id`. Sender: `users.id` (or `NULL` for automated system alerts).
  - Types: `HIGH_RISK_ALERT`, `ATTENDANCE_WARNING`, `COUNSELING_REMINDER`, `ACADEMIC_NOTICE`, `GENERAL_ANNOUNCEMENT`.
  - Status: `is_read`, `created_at`.

### 9. Auditing & System Logs
- **`AuditLog` (`audit_logs`)**: Security and administrative traceability tracking user actions, target entity, client IP address, and operation timestamps.

---

## End-to-End Functional Linkages

### How Student Academic Data Connects to ML Predictions
1. During regular academic periods, student attendance is logged in `attendance_records` and assessment scores in `academic_assessments` and `semester_results`.
2. The ML pipeline queries attendance averages, GPA trends, backlog counts, and socioeconomic attributes from `students`.
3. The trained KNN classifier returns a neighbor-vote dropout risk score and assigns a `risk_category` (`LOW`, `MEDIUM`, `HIGH`).
4. A new record is stored in `ml_predictions` along with `feature_importance_json` explaining which attributes contributed most to the risk rating.
5. If the prediction is `HIGH`, an automated rule generates corresponding entries in `recommendations` and triggers a `HIGH_RISK_ALERT` in `notifications`.

### How Interventions Connect Students and Faculty
1. Faculty members review cohort scorecards filtering by `risk_category = 'HIGH'`.
2. A faculty mentor initiates an `Intervention` linked to the `student_id`, their own `faculty_id`, and the originating `prediction_id`.
3. An action plan is formulated (e.g. remedial classes or parent meeting) and assigned a `scheduled_date`.
4. Once held, the faculty member updates `conducted_date`, records `faculty_remarks`, and tracks post-intervention progress using `improvement_status`.

### Role-Based Access Scoping
- **`ADMIN`**: Full read/write access to all entities (`users`, `roles`, `departments`, `courses`, `audit_logs`). Can view macro-level dropout statistics, system health, and institutional summaries.
- **`FACULTY`**: Read access to departmental `students`, `subjects`, `attendance_records`, `academic_assessments`, and `ml_predictions`. Write access to `interventions` (mentoring notes) and `attendance_records`.
- **`STUDENT`**: Scoped strictly to their own student profile (`user_id = auth.userId`), individual `attendance_records`, `academic_assessments`, `semester_results`, personal `recommendations`, and direct `notifications`.

---

## Module 3 & Module 4: Student Information & Online Data Collection Architecture

### 1. Architectural Overview

Module 3 (Student Information) and Module 4 (Online Data Collection) provide the structured repository and data ingestion foundation for all predictive indicators in EDPS.

```
+-------------------------------------------------------------------------------------------------+
|                                    React.js Frontend UI Layer                                   |
|   +-----------------------+   +-------------------------------+   +-------------------------+   |
|   |  StudentProfileCard   |   |   StudentForm (Data Ingest)   |   |    StudentDirectory     |   |
|   |  - Visual demographics|   |   - Multi-section cards       |   |    - Multi-filter query |   |
|   |  - Risk factor badges |   |   - Cascading dropdowns       |   |    - Pagination         |   |
|   |  - Prepared indicators|   |   - Inline field validations  |   |    - Profile inspection |   |
|   +-----------------------+   +-------------------------------+   +-------------------------+   |
+-------------------------------------------------------------------------------------------------+
                                                |
                                                | HTTP / REST (JWT Bearer Authorization)
                                                v
+-------------------------------------------------------------------------------------------------+
|                                  Spring Boot 2.7.18 Controller Layer                            |
|   StudentController (/api/students/**)          AcademicStructureController (/api/academic/**)  |
|   - POST /api/students        [ADMIN]           - GET /api/academic/departments                |
|   - GET  /api/students/me     [STUDENT]         - GET /api/academic/departments/{id}/courses   |
|   - PUT  /api/students/me     [STUDENT]         - GET /api/academic/courses/{id}/semesters     |
|   - GET  /api/students/{id}   [RBAC Ownership]  - GET /api/academic/semesters/{id}/divisions   |
|   - PUT  /api/students/{id}   [ADMIN]           - GET /api/academic/structure (Full Hierarchy) |
|   - PATCH /api/students/{id}/faculty [FACULTY]                                                  |
|   - GET  /api/students (Search) [FACULTY, ADMIN]                                                |
+-------------------------------------------------------------------------------------------------+
                                                |
                                                | DTOs (Decoupled, Validated)
                                                v
+-------------------------------------------------------------------------------------------------+
|                                        Service & Security Layer                                 |
|   StudentService / StudentServiceImpl           AcademicStructureService / Impl                 |
|   - Ownership Check (student.userId == auth.id) - Relational validation (course in dept, etc.)  |
|   - Role-Based Field Mutation Rules             - Dynamic JPA Specification Search & Filter     |
|   - Audit Logging (STUDENT_REGISTERED, etc.)    - Custom Exceptions (ResourceNotFound, Conflict)|
+-------------------------------------------------------------------------------------------------+
                                                |
                                                | Spring Data JPA / Hibernate ORM
                                                v
+-------------------------------------------------------------------------------------------------+
|                                 MySQL Relational Database (`edps`)                              |
|   `students`  |  `departments`  |  `courses`  |  `semesters`  |  `divisions`  |  `audit_logs`   |
+-------------------------------------------------------------------------------------------------+
```

### 2. Student Data Flow & Lifecycle

1. **Academic Hierarchy Setup**: Baseline departments, courses, semesters, and divisions are loaded via `DataInitializer` and queried by `AcademicStructureController`.
2. **Student Registration (Admin)**: Administrator enters student demographics, prior percentages, and institutional allocation. The backend validates non-duplication of enrollment and roll numbers and creates an initial student entity.
3. **Student Profile Access (Self-Service)**: Authenticated students call `GET /api/students/me`. The service resolves their `userId` directly from the authenticated JWT token without allowing URL parameter spoofing.
4. **Student Profile Update (Online Data Collection)**: Students can update personal, contact, family, and socioeconomic attributes via `PUT /api/students/me`. Institutional assignments and fee clearance status remain locked.
5. **Faculty Data Collection & Cohort Monitoring**: Faculty members query student cohorts using multi-criteria filters (department, semester, division, fee status). Permitted faculty can update semester progressions, division transfers, and fee statuses through `PATCH /api/students/{id}/faculty`.
6. **Traceable Auditing**: All profile creations and modifications write immutable traceability records to `audit_logs` with timestamps and actor IDs.

### 3. Role Permissions & Access Control Matrix

| Capability / Resource | ADMIN | FACULTY | STUDENT | Backend Guard Mechanism |
| :--- | :---: | :---: | :---: | :--- |
| **Register New Student Profile** | ✅ | ❌ | ❌ | `@PreAuthorize("hasRole('ADMIN')")` |
| **View Own Profile** | ✅ | ✅ | ✅ | `@PreAuthorize("hasRole('STUDENT')")` on `/me` |
| **Update Own Personal/Family Data** | ✅ | ❌ | ✅ | `@PreAuthorize("hasRole('STUDENT')")` on `/me` |
| **View Any Student Profile by ID** | ✅ | ✅ | ❌* | Service-layer ownership verification (`student.userId == auth.id`)* |
| **Update Academic/Fee Status** | ✅ | ✅ | ❌ | `@PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")` on `/faculty` |
| **Full Profile Edit (All Fields)** | ✅ | ❌ | ❌ | `@PreAuthorize("hasRole('ADMIN')")` on `PUT /{id}` |
| **Search/Filter Student Directory** | ✅ | ✅ | ❌ | `@PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")` on `GET /` |
| **View Academic Structure Lookups** | ✅ | ✅ | ✅ | `@PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")` |

*\*A student requesting `/api/students/{id}` is strictly restricted to their own record; attempting to inspect another ID returns HTTP 403 Forbidden.*

### 4. REST API Specification

| Endpoint | Method | Role Required | Description | Request Body | Response Payload |
| :--- | :---: | :---: | :--- | :--- | :--- |
| `/api/students` | `POST` | `ADMIN` | Register new student record | `StudentRequestDTO` | `ApiResponse<StudentResponseDTO>` |
| `/api/students/me` | `GET` | `STUDENT` | Retrieve own student profile | None | `ApiResponse<StudentResponseDTO>` |
| `/api/students/me` | `PUT` | `STUDENT` | Self-update personal/family details | `StudentSelfUpdateDTO` | `ApiResponse<StudentResponseDTO>` |
| `/api/students/{id}` | `GET` | `ADMIN, FACULTY, STUDENT` | Get student details by ID (Ownership verified) | None | `ApiResponse<StudentResponseDTO>` |
| `/api/students/{id}` | `PUT` | `ADMIN` | Full student profile update | `StudentUpdateDTO` | `ApiResponse<StudentResponseDTO>` |
| `/api/students/{id}/faculty` | `PATCH` | `ADMIN, FACULTY` | Update student academic/fee status | `FacultyStudentUpdateDTO` | `ApiResponse<StudentResponseDTO>` |
| `/api/students` | `GET` | `ADMIN, FACULTY` | Search & paginate student directory | Query params (`search`, `departmentId`, `semesterId`, `feeStatus`, `page`, `size`) | `ApiResponse<PagedResponse<StudentSummaryDTO>>` |
| `/api/academic/departments` | `GET` | `AUTHENTICATED` | List all departments | None | `List<DepartmentDTO>` |
| `/api/academic/departments/{id}/courses` | `GET` | `AUTHENTICATED` | List courses in department | None | `List<CourseDTO>` |
| `/api/academic/courses/{id}/semesters` | `GET` | `AUTHENTICATED` | List semesters in course | None | `List<SemesterDTO>` |
| `/api/academic/semesters/{id}/divisions` | `GET` | `AUTHENTICATED` | List divisions in semester | None | `List<DivisionDTO>` |
| `/api/academic/structure` | `GET` | `AUTHENTICATED` | Full academic hierarchy tree | None | `AcademicStructureDTO` |

### 5. Data Validation & Integrity Rules

- **Enrollment Number**: Required, unique across the entire institution, max 50 characters, auto-trimmed and uppercase-normalized.
- **Roll Number**: Required, unique per academic cohort, max 30 characters.
- **Percentages**: 10th and 12th grade percentages must reside strictly within `0.00` to `100.00`.
- **Financial & Distance Attributes**: `family_annual_income` (INR) and `distance_from_college_km` must be non-negative values.
- **Fee Compliance**: `fee_status` constrained to `PAID`, `PARTIAL`, `PENDING`, `OVERDUE`. `fee_pending_amount` must be non-negative.
- **Relational Integrity**: Spring Boot service verifies that the selected course belongs to the selected department, the selected semester belongs to that course, and the selected division belongs to that semester. Mismatches trigger descriptive HTTP 400 Bad Request responses.

---

## Database Isolation Guarantee
- **Database Schema**: `edps`
- **Host**: `localhost:3306`
- **Policy**: Absolute separation from any pre-existing databases (`scholarguard`, `smart_subscription_db`, etc.).
- The Spring Boot backend connects exclusively to `jdbc:mysql://localhost:3306/edps`.

---

## Module 5: Academic Performance Subsystem

### 1. Architectural Role & Flow
The Academic Performance Module manages the multi-dimensional tracking of student educational indicators. It captures continuous evaluation marks, attendance, assignment submissions, semester results, and backlog histories to supply real-time feature telemetry for the ML dropout prediction engine.

### 2. Database Schema Extensions
- **`academic_assessments`**:
  - `submission_status` (`VARCHAR(30)`): Constrained to `SUBMITTED`, `PENDING`, `LATE`, `NOT_SUBMITTED`.
  - `submission_date` (`DATE`): Recorded date of submission.
  - `remarks` (`VARCHAR(255)`): Qualitative evaluative notes.
- **`backlog_records`**:
  - Primary Key: `id BIGINT AUTO_INCREMENT`
  - Foreign Keys: `student_id -> students(id)`, `subject_id -> subjects(id)`, `semester_id -> semesters(id)`
  - Attributes: `exam_session` (`VARCHAR(50)`), `status` (`ENUM('PENDING', 'CLEARED')`), `cleared_date` (`DATE`), `attempts_count` (`INT`), `remarks` (`VARCHAR(255)`).

### 3. REST API Specification
- `POST /api/academic/attendance` - Record attendance (Admin/Faculty).
- `PUT /api/academic/attendance/{id}` - Update attendance record (Admin/Faculty).
- `GET /api/academic/attendance/student/{studentId}` - Get attendance logs (Role/ownership protected).
- `POST /api/academic/assessments` - Record unit test, internal exam, practical, or assignment (Admin/Faculty).
- `PUT /api/academic/assessments/{id}` - Update assessment (Admin/Faculty).
- `GET /api/academic/assessments/student/{studentId}` - Filter assessments by student, type, semester.
- `POST /api/academic/semester-results` - Record SGPA/CGPA (Admin/Faculty).
- `GET /api/academic/semester-results/student/{studentId}` - Get semester history.
- `POST /api/academic/backlogs` - Record backlog record (Admin/Faculty).
- `PUT /api/academic/backlogs/{id}` - Update backlog record or mark cleared (Admin/Faculty).
- `GET /api/academic/backlogs/student/{studentId}` - Query backlogs by student and status.
- `GET /api/academic/progress/student/{studentId}` - Calculate aggregate academic KPIs for a student.
- `GET /api/academic/progress/me` - Student self-service aggregate academic progress.

---

## Module 6: Machine Learning Prediction Subsystem & Microservice Integration

### 1. Subsystem Architecture
The prediction architecture consists of a Python FastAPI microservice (port 5001) working in tandem with the Spring Boot 2.7.18 backend (port 8081).

```
[ React SPA ]
      |
      | HTTP (Bearer JWT)
      v
[ Spring Boot Backend: /api/predictions/** ]
      |
      | 1. Query & Aggregate 12 Features from MySQL `edps`
      v
[ Spring Boot RestTemplate ] 
      |
      | HTTP POST /predict (JSON Feature Vector)
      v
[ Python FastAPI Microservice: http://localhost:5001/predict ]
      |
      | 1. Feature Engineering & Scaling Pipeline
      | 2. Scikit-Learn Model Inference (Best: KNN / 90% Acc)
      | 3. Feature Attribution & Explainability Computation
      v
[ HTTP 200 JSON Response: Risk Category, Probability, Explanations ]
      |
      v
[ Spring Boot Backend: Persist to `ml_predictions` & Audit Log ]
      |
      v
[ React SPA: Real-Time Risk Scorecard & Factor Breakdown ]
```

### 2. Evaluated Algorithms & Model Selection
5 supervised classification algorithms were trained and benchmarked against authentic student academic datasets:
1. **Decision Tree Classifier**: Accuracy = 79.17%, F1-Score = 0.6032, ROC-AUC = 0.8093
2. **Random Forest Classifier**: Accuracy = 85.00%, F1-Score = 0.6786, ROC-AUC = 0.9284
3. **Logistic Regression**: Accuracy = 85.00%, F1-Score = 0.7188, ROC-AUC = 0.9632
4. **Gaussian Naive Bayes**: Accuracy = 83.33%, F1-Score = 0.6875, ROC-AUC = 0.9317
5. **K-Nearest Neighbors (KNN)**: Accuracy = **90.00%**, F1-Score = **0.7600**, ROC-AUC = **0.9292** *(Selected as optimal deployed model)*

Model artifacts are serialized via Joblib into `ml/models/dropout_model.joblib`.

### 3. Deployed Feature Vector (12 Features)
| Feature Name | Source Entity & Field | Range / Format | Description |
| :--- | :--- | :--- | :--- |
| `attendance_percentage` | `attendance_records` | 0.0 - 100.0 | Overall lecture attendance percentage |
| `internal_marks_avg` | `academic_assessments` | 0.0 - 100.0 | Mean percentage across internal exams |
| `unit_test_avg` | `academic_assessments` | 0.0 - 100.0 | Mean percentage across unit tests |
| `assignment_completion_rate` | `academic_assessments` | 0.0 - 100.0 | Percentage of assignments submitted |
| `active_backlogs` | `backlog_records` | Integer >= 0 | Number of uncleared course backlogs |
| `cleared_backlogs` | `backlog_records` | Integer >= 0 | Number of remediated course backlogs |
| `current_cgpa` | `semester_results` | 0.0 - 10.0 | Cumulative Grade Point Average |
| `tenth_percentage` | `students.tenth_percentage` | 0.0 - 100.0 | 10th grade secondary school percentage |
| `twelfth_percentage` | `students.twelfth_percentage` | 0.0 - 100.0 | 12th grade higher secondary percentage |
| `distance_from_college_km`| `students.distance_from_college_km` | Float >= 0.0 | Transit distance from institution |
| `family_annual_income` | `students.family_annual_income` | Currency (INR) | Household annual income |
| `fee_status_numeric` | `students.fee_status` | 0, 1, 2, 3 | 0=PAID, 1=PARTIAL, 2=PENDING, 3=OVERDUE |

### 4. Risk Level Calibration
- **LOW Risk**: Dropout Probability < 35%
- **MEDIUM Risk**: 35% <= Dropout Probability < 65%
- **HIGH Risk**: Dropout Probability >= 65%


---

## Phase 7 — Dashboard & Analytics Module Architecture

The Dashboard & Analytics module aggregates live student demographic, academic telemetry, and machine learning dropout predictions directly from the normalized MySQL `edps` database without mock or synthetic counters.

### 1. Multi-Tier Telemetry Flow
```
+-------------------------------------------------------------------------------+
|                             React Frontend Dashboards                         |
|   AdminDashboard.jsx     |     FacultyDashboard.jsx     | StudentDashboard.jsx |
|   - Institutional KPIs   |     - Cohort KPIs            | - Academic KPIs     |
|   - RiskDistributionChart|     - RiskDistributionChart  | - SemesterTrendChart|
|   - DepartmentBarChart   |     - AttendanceHealthChart  | - Recommendations   |
|   - High-Risk Queue      |     - Priority Mentoring     | - Mentoring Plans   |
+-------------------------------------------------------------------------------+
                                      |
                                      | Authenticated REST Requests (Bearer JWT)
                                      v
+-------------------------------------------------------------------------------+
|                     Spring Boot Dashboard Service Layer                       |
|   DashboardController: /api/dashboard/admin, /faculty, /student/me            |
|   DashboardServiceImpl:                                                       |
|   - Real-Time Aggregation across students, ml_predictions, and interventions  |
|   - Departmental attendance averages & risk proportions                       |
|   - Dynamic semester-over-semester SGPA / CGPA tracking                       |
+-------------------------------------------------------------------------------+
                                      |
                                      | JPA Queries & Indexed Aggregations
                                      v
+-------------------------------------------------------------------------------+
|                        MySQL Database (`edps`) Port 3306                      |
|   students, departments, attendance_records, semester_results,                |
|   ml_predictions, recommendations, interventions, audit_logs                  |
+-------------------------------------------------------------------------------+
```

### 2. Dashboard Endpoints & Features
| Endpoint | Method | RBAC Roles | Description & Data Payload |
| :--- | :--- | :--- | :--- |
| `/api/dashboard/admin` | GET | `ADMIN` | Total enrolled students, high/moderate/low risk counts, active interventions, department comparison metrics, urgent high-risk student list, and audit activity ledger. |
| `/api/dashboard/faculty` | GET | `ADMIN`, `FACULTY` | Cohort-specific census, high-risk students in department, cohort average attendance percentage, active mentoring plans, and priority student cases. |
| `/api/dashboard/student/me` | GET | `STUDENT` | Authenticated student's current SGPA/CGPA, attendance compliance status, multi-semester grade progression trends, active recommendations, and scheduled mentoring sessions. |

### 3. Chart.js Visualization Components
1. **`RiskDistributionChart`**: Doughnut chart visualizing the proportion of students in High Risk (rose), Moderate Risk (amber), Low Risk (emerald), and Unassessed (slate) states.
2. **`DepartmentBarChart`**: Comparative grouped bar chart comparing total student enrollment against high-risk student counts across academic departments.
3. **`AttendanceHealthChart`**: Bar and benchmark indicator evaluating cohort attendance against the mandatory 75% institutional compliance threshold.
4. **`SemesterTrendChart`**: Multi-dataset line chart visualizing semester-over-semester SGPA and cumulative CGPA progression.

---

## Phase 8 — Recommendation, Intervention Tracking & Notifications

### 1. Automated Recommendation Engine
The recommendation engine synthesizes diagnostic insights whenever triggered manually or automatically following a Machine Learning prediction evaluation:
- **Attendance Remediation (`ATTENDANCE_IMPROVEMENT`)**: Triggered when overall attendance falls below 75.0%. Directs students to catch-up sessions and tutorial recordings.
- **Academic Tutoring (`ACADEMIC_GUIDANCE`)**: Triggered when average internal assessment scores drop below 60.0%. Recommends peer tutoring, revision materials, and faculty office hours.
- **Backlog Remediation (`BACKLOG_CLEARANCE`)**: Triggered when active course backlogs exist. Generates subject-specific remedial study schedules.
- **Pastoral Counseling (`COUNSELING_SUGGESTION`)**: Triggered when the ML model predicts HIGH dropout risk (probability >= 65.0%). Recommends confidential academic mentoring and stress counseling.
- **Financial Support (`FINANCIAL_SUPPORT`)**: Triggered when tuition fee status is `PENDING` or `OVERDUE`. Recommends institutional scholarship schemes and flexible installment plans.
- **Advanced Acceleration (`STUDY_RECOMMENDATION`)**: Triggered for students with stellar performance (CGPA >= 8.5 and attendance >= 85%) to pursue competitive technical projects and honors certifications.

### 2. Intervention & Mentoring Case Lifecycle
```
[SCHEDULED] 
     │
     ▼ (Faculty conducts session & initiates action plan)
[IN_PROGRESS]
     │
     ├───────────► [FOLLOW_UP_REQUIRED] (Student needs re-evaluation / further checks)
     │                     │
     ▼                     ▼
[COMPLETED] (Measurable improvement attained or case formally concluded)
```
- **Improvement Evaluation Scale**: `PENDING_EVALUATION`, `SIGNIFICANT_IMPROVEMENT`, `MODERATE_IMPROVEMENT`, `NO_CHANGE`, `FURTHER_DETERIORATION`.
- **Role Enforcement**: Faculty and Administrators hold full permissions to create interventions, log session notes, and record improvement statuses. Students maintain strictly read-only transparency to review their assigned action plans and follow-up checkpoints.

### 3. Notification Dispatching & High-Risk Alerts
- **Real-Time Notification Hub**: Header-mounted bell widget with real-time unread badge, 25-second auto-poll, dropdown preview, and one-click mark-as-read.
- **Automatic High-Risk Alert Trigger**: Integrated directly into `PredictionServiceImpl`. When any predictive evaluation yields a HIGH risk level (dropout probability >= 65.0%), the system automatically dispatches priority alerts to:
  1. The student with personalized support guidance.
  2. Institutional administrators and departmental faculty mentors for prompt intervention.
- **24-Hour Deduplication Window**: Prevents notification spam by ensuring a student or mentor receives at most one high-risk alert for the same prediction assessment within any 24-hour cycle.

### 4. Phase 8 REST API Matrix
| Endpoint | Method | Allowed Roles | Description |
| :--- | :--- | :--- | :--- |
| `/api/recommendations/student/{id}` | GET | `ADMIN`, `FACULTY` | Get all recommendations for a specific student |
| `/api/recommendations/my` | GET | `STUDENT` | Get authenticated student's personalized recommendations |
| `/api/recommendations/generate/{id}` | POST | `ADMIN`, `FACULTY` | Manually trigger rule-based recommendation generation |
| `/api/recommendations/{id}/status` | PATCH | `ADMIN`, `FACULTY`, `STUDENT` | Update recommendation status (`ACCEPTED`, `COMPLETED`, etc.) |
| `/api/interventions` | POST | `ADMIN`, `FACULTY` | Schedule a new student intervention plan |
| `/api/interventions` | GET | `ADMIN`, `FACULTY` | List all institutional interventions |
| `/api/interventions/faculty/my` | GET | `FACULTY` | List interventions managed by authenticated faculty member |
| `/api/interventions/student/{id}` | GET | `ADMIN`, `FACULTY` | List all interventions for a specific student |
| `/api/interventions/my` | GET | `STUDENT` | List authenticated student's assigned intervention plans |
| `/api/interventions/{id}/progress` | PATCH | `ADMIN`, `FACULTY` | Update intervention status, outcome, and follow-up date |
| `/api/notifications` | GET | Authenticated | List all notifications for authenticated user |
| `/api/notifications/unread-count` | GET | Authenticated | Get current unread notification count |
| `/api/notifications/{id}/read` | PATCH | Authenticated | Mark a specific notification as read |
| `/api/notifications/mark-all-read` | PATCH | Authenticated | Mark all notifications as read |

---

## Phase 9 — Report Generation Module & Full Admin Management

### 1. Document & Report Generation Architecture
The Report Generation Module (`com.edps.service.ReportService` and `PdfReportGeneratorService`) compiles structured institutional analytics from the MySQL database and provides two complementary outputs:
1. **Interactive JSON Previews**: Rich data payload containing institutional metadata, KPI metric cards, column headers, and row data for responsive on-screen rendering.
2. **Clean Vector OpenPDF Documents**: A4 documents styled with LibrePDF OpenPDF 1.3.30 featuring:
   - Institutional banner with name, report title, date, and generation actor.
   - 4 colored KPI metric summary cards highlighting key indicators.
   - Alternating zebra-striped data tables with color-coded risk and status badges.
   - Two-pass `PdfPageEventHelper` rendering running page numbers ("Page X of Y") and confidentiality notices.

#### The 6 Specialized Report Catalogs:
| Report Type Enum | Display Title | Description & Target Audience |
| :--- | :--- | :--- |
| `STUDENT_PERFORMANCE` | Student Academic Performance Report | Longitudinal scorecard of assessments, attendance, SGPA, CGPA, and backlog history. |
| `STUDENT_RISK_PREDICTION` | Student Risk Prediction Report | In-depth machine learning risk evaluation, KNN risk score, and contributing risk factors. |
| `ATTENDANCE_REPORT` | Attendance Health Report | Subject-wise lecture attendance compliance and institutional shortage rosters. |
| `DEPARTMENT_REPORT` | Department Academic & Risk Report | Departmental enrollment census, risk distributions, and academic metrics overview. |
| `PREDICTION_SUMMARY` | ML Prediction Summary Report | Institutional predictive model analytics, high-risk rosters, and feature breakdowns. |
| `INTERVENTION_REPORT` | Intervention & Mentoring Report | Mentoring cases, session counseling logs, and student improvement outcomes. |

#### Report RBAC & Student Isolation Policy:
- **`ADMIN` & `FACULTY`**: Full access to all 6 reports across all departments and students.
- **`STUDENT`**: Strictly isolated to their own personal reports (`STUDENT_PERFORMANCE`, `STUDENT_RISK_PREDICTION`, `ATTENDANCE_REPORT`). Access to departmental or other students' reports is blocked with HTTP 403 Forbidden.

### 2. Comprehensive Admin Management Console
The Admin Management Module (`com.edps.controller.AdminManagementController` and `AdminManagementServiceImpl`) provides governance over the entire academic ecosystem:
- **User Governance (`/api/admin/users`)**: Searchable user directory with role and status filters. Safely toggles active/inactive account status. Never exposes BCrypt password hashes in DTO payloads.
- **Faculty Management (`/api/admin/faculty`)**: Administrative creation and editing of faculty mentor accounts with department linkages and academic designations.
- **Academic Structure Hierarchy**:
  - Departments (`/api/admin/departments`): CRUD for faculties and schools.
  - Courses / Programs (`/api/admin/courses`): CRUD for degree programs and semester durations.
  - Semesters (`/api/admin/semesters`): CRUD for academic terms (`ODD`/`EVEN`) and calendar years.
  - Divisions (`/api/admin/divisions`): CRUD for classroom sections and student capacity limits.
- **System Activity & Audit Trail (`/api/admin/audit-logs`)**: Real-time immutable journal recording user status updates, report exports, model parameter changes, and administrative actions.
- **System Settings & ML Risk Sensitivity (`/api/admin/settings`)**: Dynamic configuration of institutional branding, high-risk probability thresholds (default 0.65), moderate-risk thresholds (default 0.35), attendance shortage warning cutoffs (default 75.0%), and automated mentoring triggers.

---

## Phase 10 — Complete System Integration & Verification Pass

### 1. End-to-End System Life Cycle
```
[Student Registration / CSV Ingestion] (Modules 3 & 4)
                  │
                  ▼
[Continuous Assessment & Attendance Entry] (Module 5)
                  │
                  ▼
[FastAPI Scikit-Learn Model Prediction] (Module 6)
                  │
                  ├──────────────────────────────────┐
                  ▼                                  ▼
   [High Risk Triggers Alert]          [Rule-Based AI Recommendations]
          (Module 10)                             (Module 8)
                  │                                  │
                  └─────────────────┬────────────────┘
                                    ▼
                     [Faculty Mentoring Intervention]
                               (Module 12)
                                    │
                                    ▼
               [Executive & Cohort Analytics Dashboards]
                              (Modules 7 & 11)
                                    │
                                    ▼
                 [OpenPDF Institutional Report Exports]
                                (Module 9)
```

### 2. Verification Summary
The complete system was validated using automated PowerShell integration scripts (`scratch/test_phase9_phase10.ps1`):
- **Authentication**: JWT token issuance and RBAC verification for Admin, Faculty, and Student personas.
- **Report Preview & PDF Generation**: 100% success across all 6 report types generating valid `%PDF-` documents.
- **Security Isolation**: Zero data leaks; student role correctly forbidden from accessing unauthorized reports.
- **Admin Management**: User toggling, faculty creation, academic structure CRUD, audit logs, and settings verified.
- **Production Build**: Zero frontend bundling or backend compilation errors.



