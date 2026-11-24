-- =====================================================================
-- Early Dropout Prediction System (EDPS) - Phase 2 Database Schema
--
-- STRICT ISOLATION POLICY:
-- This script applies EXCLUSIVELY to the 'edps' database.
-- No other database on this MySQL instance is touched or referenced.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `edps`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `edps`;

-- =====================================================================
-- SECTION A: USERS & ROLE-BASED AUTHENTICATION
-- Roles: ADMIN, FACULTY, STUDENT
-- =====================================================================

CREATE TABLE IF NOT EXISTS `roles` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(30) NOT NULL UNIQUE COMMENT 'ADMIN, FACULTY, STUDENT',
  `description` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'BCrypt hash; never plaintext',
  `full_name` VARCHAR(100) NOT NULL,
  `phone_number` VARCHAR(20) NULL,
  `role_id` BIGINT NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE, INACTIVE, SUSPENDED, LOCKED',
  `last_login` DATETIME NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_users_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_users_role` (`role_id`),
  INDEX `idx_users_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION B: ACADEMIC INSTITUTIONAL STRUCTURE
-- Departments, Courses, Semesters, Divisions
-- =====================================================================

CREATE TABLE IF NOT EXISTS `departments` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(20) NOT NULL UNIQUE,
  `name` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `courses` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `department_id` BIGINT NOT NULL,
  `course_code` VARCHAR(20) NOT NULL UNIQUE,
  `course_name` VARCHAR(100) NOT NULL,
  `total_semesters` INT NOT NULL DEFAULT 8,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_courses_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_courses_dept` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `semesters` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `course_id` BIGINT NOT NULL,
  `semester_number` INT NOT NULL,
  `academic_year` VARCHAR(20) NOT NULL COMMENT 'e.g. 2026-2027',
  `term` VARCHAR(10) NOT NULL DEFAULT 'ODD' COMMENT 'ODD, EVEN',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_semesters_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `uq_course_semester_year` UNIQUE (`course_id`, `semester_number`, `academic_year`),
  INDEX `idx_semesters_course` (`course_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `divisions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `semester_id` BIGINT NOT NULL,
  `division_name` VARCHAR(20) NOT NULL,
  `room_number` VARCHAR(50) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_divisions_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `uq_semester_division` UNIQUE (`semester_id`, `division_name`),
  INDEX `idx_divisions_semester` (`semester_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION C: STUDENT INFORMATION & SOCIO-ECONOMIC PROFILE
-- =====================================================================

CREATE TABLE IF NOT EXISTS `students` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL UNIQUE COMMENT 'Optional link to login user account',
  `enrollment_number` VARCHAR(50) NOT NULL UNIQUE,
  `roll_number` VARCHAR(30) NOT NULL,
  `department_id` BIGINT NOT NULL,
  `course_id` BIGINT NOT NULL,
  `current_semester_id` BIGINT NOT NULL,
  `division_id` BIGINT NOT NULL,
  -- Personal demographics
  `first_name` VARCHAR(50) NOT NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `gender` VARCHAR(15) NOT NULL COMMENT 'MALE, FEMALE, OTHER',
  `date_of_birth` DATE NULL,
  `admission_date` DATE NOT NULL,
  `contact_number` VARCHAR(20) NULL,
  `address` TEXT NULL,
  -- Socioeconomic and prior academic background indicators
  `tenth_percentage` DECIMAL(5,2) NULL,
  `twelfth_percentage` DECIMAL(5,2) NULL,
  `father_education` VARCHAR(100) NULL,
  `mother_education` VARCHAR(100) NULL,
  `father_occupation` VARCHAR(100) NULL,
  `mother_occupation` VARCHAR(100) NULL,
  `family_annual_income` DECIMAL(12,2) NULL,
  `distance_from_college_km` DECIMAL(5,2) NULL,
  `fee_status` VARCHAR(20) NOT NULL DEFAULT 'PAID' COMMENT 'PAID, PARTIAL, PENDING, OVERDUE',
  `fee_pending_amount` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `extracurricular_participation` VARCHAR(255) NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_students_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_students_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_students_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_students_semester` FOREIGN KEY (`current_semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_students_division` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_students_dept` (`department_id`),
  INDEX `idx_students_course` (`course_id`),
  INDEX `idx_students_sem` (`current_semester_id`),
  INDEX `idx_students_div` (`division_id`),
  INDEX `idx_students_fee_status` (`fee_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION D: ACADEMIC PERFORMANCE, ATTENDANCE & ASSESSMENTS
-- =====================================================================

CREATE TABLE IF NOT EXISTS `subjects` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `semester_id` BIGINT NOT NULL,
  `subject_code` VARCHAR(20) NOT NULL,
  `subject_name` VARCHAR(100) NOT NULL,
  `credits` INT NOT NULL DEFAULT 3,
  `is_practical` BOOLEAN NOT NULL DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_subjects_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `uq_semester_subject_code` UNIQUE (`semester_id`, `subject_code`),
  INDEX `idx_subjects_sem` (`semester_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `attendance_records` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `subject_id` BIGINT NOT NULL,
  `semester_id` BIGINT NOT NULL,
  `total_lectures` INT NOT NULL,
  `attended_lectures` INT NOT NULL,
  `attendance_percentage` DECIMAL(5,2) NOT NULL,
  `record_month` VARCHAR(20) NOT NULL COMMENT 'e.g. August 2026',
  `recorded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_att_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_att_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_att_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX `idx_att_student` (`student_id`),
  INDEX `idx_att_subject` (`subject_id`),
  INDEX `idx_att_percentage` (`attendance_percentage`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `academic_assessments` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `subject_id` BIGINT NOT NULL,
  `semester_id` BIGINT NOT NULL,
  `assessment_type` VARCHAR(30) NOT NULL COMMENT 'UNIT_TEST, INTERNAL_EXAM, PRACTICAL, ASSIGNMENT',
  `assessment_name` VARCHAR(100) NOT NULL,
  `max_marks` DECIMAL(5,2) NOT NULL,
  `obtained_marks` DECIMAL(5,2) NOT NULL,
  `is_passed` BOOLEAN NOT NULL DEFAULT TRUE,
  `recorded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_assess_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_assess_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_assess_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX `idx_assess_student` (`student_id`),
  INDEX `idx_assess_type` (`assessment_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `semester_results` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `semester_id` BIGINT NOT NULL,
  `sgpa` DECIMAL(4,2) NOT NULL,
  `cgpa` DECIMAL(4,2) NOT NULL,
  `total_credits_earned` INT NOT NULL,
  `backlogs_count` INT NOT NULL DEFAULT 0,
  `backlog_subjects` TEXT NULL,
  `result_status` VARCHAR(20) NOT NULL DEFAULT 'PASS' COMMENT 'PASS, FAIL, ATKT',
  `declared_date` DATE NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_semres_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_semres_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `uq_student_semester_result` UNIQUE (`student_id`, `semester_id`),
  INDEX `idx_semres_student` (`student_id`),
  INDEX `idx_semres_cgpa` (`cgpa`),
  INDEX `idx_semres_backlogs` (`backlogs_count`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION E: MACHINE LEARNING PREDICTIONS
-- Risk Categories: LOW, MEDIUM, HIGH
-- =====================================================================

CREATE TABLE IF NOT EXISTS `ml_predictions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `prediction_date` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `dropout_probability` DECIMAL(5,4) NOT NULL COMMENT 'Calibrated score 0.0000 to 1.0000',
  `risk_category` VARCHAR(20) NOT NULL COMMENT 'LOW, MEDIUM, HIGH',
  `model_version` VARCHAR(50) NOT NULL,
  `prediction_status` VARCHAR(30) NOT NULL DEFAULT 'ACTIVE' COMMENT 'ACTIVE, CONFIRMED, REVIEWED, DISMISSED',
  `feature_importance_json` TEXT NULL COMMENT 'JSON payload of top weighted risk contributors',
  `notes` TEXT NULL,
  CONSTRAINT `fk_mlp_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX `idx_mlp_student` (`student_id`),
  INDEX `idx_mlp_risk` (`risk_category`),
  INDEX `idx_mlp_date` (`prediction_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION F: PERSONALIZED RECOMMENDATIONS
-- Types: ACADEMIC_GUIDANCE, COUNSELING_SUGGESTION, ATTENDANCE_IMPROVEMENT, etc.
-- =====================================================================

CREATE TABLE IF NOT EXISTS `recommendations` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `prediction_id` BIGINT NULL,
  `recommendation_type` VARCHAR(50) NOT NULL COMMENT 'ACADEMIC_GUIDANCE, COUNSELING_SUGGESTION, ATTENDANCE_IMPROVEMENT, STUDY_RECOMMENDATION, PERFORMANCE_IMPROVEMENT',
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT NOT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, APPLIED, DISMISSED',
  `generated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_rec_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_rec_prediction` FOREIGN KEY (`prediction_id`) REFERENCES `ml_predictions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_rec_student` (`student_id`),
  INDEX `idx_rec_type` (`recommendation_type`),
  INDEX `idx_rec_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION G: INTERVENTION TRACKING
-- Associating Students, Faculty, and Mentoring Outcomes
-- =====================================================================

CREATE TABLE IF NOT EXISTS `interventions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `faculty_id` BIGINT NOT NULL COMMENT 'FK to users table (faculty member)',
  `prediction_id` BIGINT NULL,
  `intervention_type` VARCHAR(50) NOT NULL COMMENT 'COUNSELING, ACADEMIC_MENTORING, ATTENDANCE_PLAN, PARENT_MEETING, FINANCIAL_ASSISTANCE, ACTION_PLAN',
  `action_plan` TEXT NOT NULL,
  `scheduled_date` DATE NOT NULL,
  `conducted_date` DATE NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED' COMMENT 'SCHEDULED, IN_PROGRESS, COMPLETED, CANCELLED',
  `improvement_status` VARCHAR(50) NOT NULL DEFAULT 'PENDING_EVALUATION' COMMENT 'SIGNIFICANT_IMPROVEMENT, MODERATE_IMPROVEMENT, NO_CHANGE, FURTHER_DETERIORATION, PENDING_EVALUATION',
  `faculty_remarks` TEXT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_intv_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_intv_faculty` FOREIGN KEY (`faculty_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_intv_prediction` FOREIGN KEY (`prediction_id`) REFERENCES `ml_predictions` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_intv_student` (`student_id`),
  INDEX `idx_intv_faculty` (`faculty_id`),
  INDEX `idx_intv_status` (`status`),
  INDEX `idx_intv_improvement` (`improvement_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION H: NOTIFICATIONS & ALERTS
-- High-risk alerts, academic notices, reminders
-- =====================================================================

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `recipient_id` BIGINT NOT NULL COMMENT 'FK to users table',
  `sender_id` BIGINT NULL COMMENT 'FK to users table; NULL represents automated system notification',
  `notification_type` VARCHAR(50) NOT NULL COMMENT 'HIGH_RISK_ALERT, ATTENDANCE_WARNING, COUNSELING_REMINDER, ACADEMIC_NOTICE, GENERAL_ANNOUNCEMENT',
  `title` VARCHAR(200) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` BOOLEAN NOT NULL DEFAULT FALSE,
  `reference_id` BIGINT NULL COMMENT 'Optional pointer to related entity (e.g. prediction or intervention)',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notif_recipient` FOREIGN KEY (`recipient_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_notif_sender` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_notif_recipient` (`recipient_id`),
  INDEX `idx_notif_read` (`is_read`),
  INDEX `idx_notif_type` (`notification_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================================
-- SECTION I: AUDIT LOGS & SYSTEM ACTIVITY
-- Tracking administrative actions and system events
-- =====================================================================

CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `user_id` BIGINT NULL COMMENT 'FK to users table; NULL for automated system background processes',
  `action` VARCHAR(100) NOT NULL COMMENT 'e.g. USER_LOGIN, PREDICTION_GENERATED, INTERVENTION_CREATED',
  `entity_name` VARCHAR(50) NOT NULL COMMENT 'e.g. User, Student, MLPrediction, Intervention',
  `entity_id` VARCHAR(50) NULL,
  `ip_address` VARCHAR(50) NULL,
  `details` TEXT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_audit_user` (`user_id`),
  INDEX `idx_audit_action` (`action`),
  INDEX `idx_audit_timestamp` (`timestamp`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
