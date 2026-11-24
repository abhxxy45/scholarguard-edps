# Early Dropout Prediction System (EDPS)

> **Final Year Engineering Project — Completed Implementation (All 12 Modules / Phases 1–10 Active)**  
> An intelligent, proactive academic retention and early dropout intervention system powered by modern web technologies, Spring Boot, OpenPDF reporting, and Scikit-Learn machine learning pipelines.

---

## 🏗️ System Architecture

```
                          +------------------------------------------+
                          |        React.js Web Application          |
                          |   Tailwind CSS + Chart.js + Lucide Icons  |
                          +------------------------------------------+
                                               |
                                               | REST API + JWT Authentication
                                               v
                          +------------------------------------------+
                          |        Spring Boot 2.7.18 Backend        |
                          |  Spring Security + Data JPA + OpenPDF    |
                          +------------------------------------------+
                                         /            \
                   Hibernate JPA SQL    /              \  Inference Bridge (HTTP)
                                       /                \
                                      v                  v
                      +-------------------+        +--------------------+
                      |  MySQL Database   |        |  FastAPI ML Engine |
                      |  (Schema: `edps`) |        |  Scikit-Learn KNN  |
                      +-------------------+        +--------------------+
```

---

## 📁 Repository Structure

```
final_year_project_EDPS/
├── frontend/             # React.js SPA (Vite + Tailwind CSS + Bootstrap + Axios + Chart.js)
│   ├── src/
│   │   ├── api/          # Pre-configured Axios endpoints (auth, student, academic, prediction, dashboard, report, admin)
│   │   ├── components/   # Modular UI widgets (ReportCenter, Admin management, charts, interventions, notifications)
│   │   ├── pages/        # Role-based dashboards (AdminDashboard, FacultyDashboard, StudentDashboard)
│   │   └── context/      # AuthContext managing JWT state and active personas
│   ├── public/           # Static assets
│   └── package.json      # Dependencies and npm build scripts
│
├── backend/              # Java Spring Boot 2.7.18 REST API (Maven)
│   ├── src/main/java/com/edps/
│   │   ├── controller/   # REST Controllers (Auth, Student, Academic, Prediction, Dashboard, Report, Admin)
│   │   ├── service/      # Business logic and OpenPDF rendering (PdfReportGeneratorService, ReportService, etc.)
│   │   ├── repository/   # Spring Data JPA repositories
│   │   ├── entity/       # 16 JPA entities mapped strictly to MySQL schema `edps`
│   │   ├── dto/          # Data Transfer Objects enforcing security and data cleanliness
│   │   └── security/     # JWT authentication filter and Spring Security RBAC configuration
│   ├── src/main/resources# application.properties (MySQL connection strictly on port 3306/edps)
│   └── pom.xml           # LibrePDF OpenPDF, Spring Boot Starters, MySQL Connector
│
├── ml/                   # Python Machine Learning Subsystem
│   ├── datasets/         # raw/ and processed/ student data
│   ├── preprocessing/    # data_cleaner.py, feature_engineering.py
│   ├── training/         # train_model.py (benchmarks 5 classifiers; active artifact is KNN)
│   ├── evaluation/       # evaluate_model.py (Confusion Matrix, ROC-AUC, Accuracy)
│   ├── models/           # Serialized model (.joblib) and scaler (.pkl)
│   ├── service/          # FastAPI inference microservice (port 5001)
│   └── requirements.txt  # FastAPI, uvicorn, scikit-learn, pandas, numpy
│
├── database/             # Database initialization and isolation scripts
│   ├── 01_create_database.sql # Creates isolated `edps` schema
│   └── README.md         # Database isolation rules and parameters
│
├── docs/                 # Project documentation and specifications
│   ├── ARCHITECTURE.md   # Complete architectural breakdown across all 12 modules
│   └── MODULES.md        # Comprehensive module documentation and workflows
│
└── scratch/              # End-to-end integration and automated verification test scripts
```

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, JavaScript (ES6+), Vite, Tailwind CSS, Bootstrap grid utilities, Axios, Chart.js, Lucide Icons |
| **Backend** | Java 8/11, Spring Boot 2.7.18, Spring Security (RBAC + JWT), Spring Data JPA, Hibernate, Maven |
| **PDF Reporting** | LibrePDF OpenPDF 1.3.30 (A4 vector rendering, KPI cards, institutional headers, page number footers) |
| **Database** | MySQL 8.x / MariaDB (XAMPP), Isolated Schema: `edps` (16 normalized relational tables) |
| **Machine Learning** | Python 3.13, FastAPI, Uvicorn, Scikit-Learn (K-Nearest Neighbors), Pandas, NumPy, Joblib |
| **Security Architecture** | Role-Based Access Control (`ADMIN`, `FACULTY`, `STUDENT`), BCrypt Password Encryption, JWT Bearer Tokens |

---

## 🔒 Database Isolation Policy

> **CRITICAL**: This project connects **ONLY** to the `edps` database. It does not touch, modify, or query any other databases on the host system.

- **Host**: `localhost:3306`
- **Database**: `edps`
- **User**: `root`
- **Password**: *(empty by default on XAMPP)*

---

## 📋 The 12 Core System Modules

All 12 modules specified in the EDPS project synopsis are fully implemented and integrated:

1. **Login & Authentication Module**: Secure multi-role auth, JWT generation/validation, BCrypt password hashing.
2. **User Management Module**: Safe administrative user directory, role assignments, account status activation/deactivation.
3. **Student Information Module**: Demographic, family, and socio-economic data collection and profile editing.
4. **Online Data Collection Module**: Dynamic student registration and bulk CSV academic record ingestion.
5. **Academic Performance Module**: Internal assessment tracking, unit tests, assignment submissions, SGPA, CGPA, and backlogs.
6. **Machine Learning Prediction Module**: Scikit-Learn K-Nearest Neighbors providing neighbor-vote risk scores, risk classification (`HIGH`, `MEDIUM`, `LOW`), and explainable factor attribution. Scores are not described as calibrated probabilities.
7. **Dashboard & Analytics Module**: Role-tailored dashboards with Chart.js risk distributions, department bar charts, and trend lines.
8. **Recommendation Module**: Rule-based and AI-driven remediation strategies based on attendance, marks, and backlogs.
9. **Intervention Tracking Module**: Mentoring cases, status workflows (`SCHEDULED`, `IN_PROGRESS`, `COMPLETED`), action notes, and outcome monitoring.
10. **Notification Module**: Real-time broadcast alerts and notification bell feed for high-risk warnings and meeting schedules.
11. **Report Generation Module**: 6 specialized institutional reports with interactive table previews and clean vector OpenPDF export.
12. **Admin Management Module**: Complete governance over Departments, Courses, Semesters, Divisions, Faculty Mentors, System Activity Logs, and Risk Thresholds.

---

## 📄 Supported Report Generation Types (OpenPDF)

The EDPS Report Generation Center supports 6 specialized reports with instantaneous PDF export:
- **Student Performance Report**: Comprehensive student scorecard with attendance, marks, and semester GPA history.
- **Student Risk Prediction Report**: In-depth machine learning risk assessment, KNN risk score, and contributing risk factors.
- **Attendance Health Report**: Institutional and departmental lecture attendance compliance and shortage rosters.
- **Department Academic & Risk Report**: Department-wide student enrollment census and risk level distributions.
- **ML Prediction Summary Report**: Institutional predictive model performance, high-risk student rosters, and feature breakdowns.
- **Intervention & Mentoring Report**: Faculty counseling cases, progress notes, and student recovery outcomes.

---

## 🚀 Running the System

### 1. Start MySQL Server
Ensure MySQL is running on `localhost:3306` with schema `edps`:
```powershell
& "C:\xampp\mysql\bin\mysqld.exe" --console
```

### 2. Start Python ML Microservice
From the `ml` directory:
```powershell
cd ml
python -m uvicorn service.app:app --host 0.0.0.0 --port 5001
```

### 3. Start Spring Boot Backend
From the `backend` directory:
```powershell
cd backend
& "C:\Users\Abhay\.local\maven\bin\mvn.cmd" spring-boot:run
```
- API Base URL: `http://localhost:8081/api`
- Swagger / Status: `http://localhost:8081/api/status`

### 4. Start React Frontend
From the `frontend` directory:
```powershell
cd frontend
npm run dev
```
- Frontend Web App: `http://localhost:5173`

---

## 👥 Demo Accounts

Seeded admin, faculty, and student accounts are created by `DataInitializer` and local seed scripts. Do not publish credentials in the repository or final documentation; use the local test harness for verification.

---

## ✅ Automated End-to-End Verification

To execute the automated end-to-end integration test verifying all 12 modules:
```powershell
powershell -ExecutionPolicy Bypass -File .\scratch\test_phase9_phase10.ps1
```
Result: **100% Passed across authentication, reports, PDF export, security isolation, admin CRUD, and all dashboards.**

---

## Android APK

A debug Capacitor Android build is available at:

- `EDPS-debug.apk` in the project root
- `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

Build details:

- App ID: `com.edps.app`; app label: `EDPS`
- `minSdkVersion 24`, `compileSdkVersion 36`, `targetSdkVersion 36`
- Java 21 is required for the Gradle build (`C:\Users\Abhay\.jdks\jbr-21.0.11`)
- Android SDK: `C:\Users\Abhay\AppData\Local\Android\Sdk`
- Cleartext HTTP is enabled for local demo connectivity

The APK was built against `VITE_API_BASE_URL=http://10.49.247.241:8081/api`. Rebuild if the host LAN IP changes:

```powershell
cd frontend
$env:VITE_API_BASE_URL='http://<host-lan-ip>:8081/api'
npm.cmd run build
npx.cmd cap sync android
cd android
$env:JAVA_HOME='C:\Users\Abhay\.jdks\jbr-21.0.11'
$env:ANDROID_HOME='C:\Users\Abhay\AppData\Local\Android\Sdk'
.\gradlew.bat assembleDebug
```

The APK has not been installed or launched on a physical device/emulator in this environment; no Android Virtual Device is configured.
