# EDPS 12 Core System Modules Specification

The Early Dropout Prediction System is decomposed into 12 functional modules:

---

### 1. Login & Authentication
- Secure authentication supporting multi-factor or JWT-based token generation.
- Role-based redirection upon login (Admin, Faculty, Student).

### 2. User Management
- Provisioning and role assignment for Admin, Faculty, and Student accounts.
- Password resets, status toggles (Active / Suspended), and profile editing.

### 3. Student Information Module
- Central repository for student demographics, program, department, semester, and mentor allocation.

### 4. Online Data Collection
- Multi-format ingestion: manual entry forms and CSV/Excel bulk uploads for attendance, midterms, and fee records.

### 5. Academic Performance Module
- Dynamic tracking of semester-wise GPA, continuous internal assessment (CIA) marks, and course backlog logs.

### 6. Machine Learning Prediction Module
- Python-driven inference evaluating attendance, grades, and socio-economic markers.
- Multi-tier risk categorization: Low Risk, Medium Risk, High Risk, Critical.

### 7. Dashboard & Analytics Module
- Interactive data visualizations with Chart.js: risk breakdowns, batch dropout trends, and feature contribution plots.

### 8. Recommendation Module
- Automated rule-based and predictive suggestions (e.g. remedial classes, financial aid counseling, mentor check-ins).

### 9. Notification Module
- Automated notification pipeline sending email and in-app alerts when student risk exceeds preset warning thresholds.

### 10. Report Generation Module
- Exporting institutional reports in PDF and Excel formats for accreditation, HOD reviews, and academic audits.

### 11. Admin Dashboard
- Macro-level KPI monitoring: total enrollment, overall institutional dropout risk percentage, active interventions, and system health.

### 12. Intervention Tracking Module
- Case management system for counselors and faculty to record meeting notes, intervention targets, and post-intervention student recovery progress.
