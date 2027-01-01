-- =====================================================================
-- Early Dropout Prediction System (EDPS) - Schema Extension (Phase 3/4/5)
--
-- STRICT ISOLATION POLICY:
-- This script applies EXCLUSIVELY to the 'edps' database.
-- Additive only: no DROP, no ALTER of existing tables, no data deletion.
-- =====================================================================

USE `edps`;

-- ---------------------------------------------------------------------
-- EXAMINER ROLE (added to existing roles table)
-- ---------------------------------------------------------------------
INSERT IGNORE INTO `roles` (`name`, `description`, `created_at`)
VALUES ('EXAMINER', 'Examination Centre - manages marks, CGPA and semester results', CURRENT_TIMESTAMP);

-- ---------------------------------------------------------------------
-- TABLE: examination_records
-- Examiner-entered examination marks, CGPA and semester results.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `examination_records` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `student_id` BIGINT NOT NULL,
  `semester_id` BIGINT NOT NULL,
  `subject_id` BIGINT NOT NULL,
  `examination_type` VARCHAR(30) NOT NULL COMMENT 'UNIT_TEST, INTERNAL_EXAM, PRACTICAL, ASSIGNMENT, FINAL_EXAM',
  `examination_name` VARCHAR(100) NOT NULL COMMENT 'e.g. Internal Exam 1, Final Exam',
  `examination_year` VARCHAR(20) NOT NULL COMMENT 'e.g. 2026-2027',
  `max_marks` DECIMAL(6,2) NOT NULL COMMENT 'Maximum marks for the examination',
  `obtained_marks` DECIMAL(6,2) NOT NULL COMMENT 'Marks obtained by the student',
  `grade` VARCHAR(5) NULL COMMENT 'Letter grade where applicable',
  `sgpa` DECIMAL(4,2) NULL COMMENT 'Semester GPA derived from this result where applicable',
  `cgpa` DECIMAL(4,2) NULL COMMENT 'Cumulative GPA where applicable',
  `result_status` VARCHAR(20) NOT NULL DEFAULT 'PASS' COMMENT 'PASS, FAIL, ATKT',
  `recorded_by` BIGINT NULL COMMENT 'FK to users (examiner who entered)',
  `updated_by` BIGINT NULL COMMENT 'FK to users (examiner who last modified)',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_exam_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_exam_semester` FOREIGN KEY (`semester_id`) REFERENCES `semesters` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_exam_subject` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_exam_recorded_by` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_exam_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  -- Prevent duplicate examination records for the same student/semester/subject/type/year
  CONSTRAINT `uq_examination_record` UNIQUE (
    `student_id`, `semester_id`, `subject_id`, `examination_type`, `examination_year`
  ),
  INDEX `idx_exam_student` (`student_id`),
  INDEX `idx_exam_semester` (`semester_id`),
  INDEX `idx_exam_subject` (`subject_id`),
  INDEX `idx_exam_type_year` (`examination_type`, `examination_year`),
  INDEX `idx_exam_recorded_by` (`recorded_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- TABLE: admission_submissions
-- Held admission submissions awaiting Excel generation / account creation.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admission_submissions` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `submission_reference` VARCHAR(40) NOT NULL UNIQUE COMMENT 'Unique submission identifier (e.g. ADM-20260801-0001)',
  `first_name` VARCHAR(50) NOT NULL,
  `middle_name` VARCHAR(50) NULL,
  `last_name` VARCHAR(50) NOT NULL,
  `date_of_birth` DATE NULL,
  `gender` VARCHAR(15) NOT NULL COMMENT 'MALE, FEMALE, OTHER',
  `contact_number` VARCHAR(20) NULL,
  `email` VARCHAR(100) NULL,
  `address` TEXT NULL,
  `department_id` BIGINT NOT NULL,
  `course_id` BIGINT NOT NULL,
  `division_id` BIGINT NOT NULL,
  `admission_year` VARCHAR(20) NOT NULL,
  `roll_number` VARCHAR(30) NOT NULL,
  `tenth_percentage` DECIMAL(5,2) NULL,
  `twelfth_percentage` DECIMAL(5,2) NULL,
  `father_education` VARCHAR(100) NULL,
  `mother_education` VARCHAR(100) NULL,
  `father_occupation` VARCHAR(100) NULL,
  `mother_occupation` VARCHAR(100) NULL,
  `family_annual_income` DECIMAL(12,2) NULL,
  `distance_from_college_km` DECIMAL(5,2) NULL,
  `fee_status` VARCHAR(20) NOT NULL DEFAULT 'PAID',
  `extracurricular_participation` VARCHAR(255) NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING' COMMENT 'PENDING, VALIDATED, IMPORTED, REJECTED',
  `submitted_by` BIGINT NULL COMMENT 'FK to users (faculty who submitted)',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_adm_dept` FOREIGN KEY (`department_id`) REFERENCES `departments` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_adm_course` FOREIGN KEY (`course_id`) REFERENCES `courses` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_adm_division` FOREIGN KEY (`division_id`) REFERENCES `divisions` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_adm_submitted_by` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  INDEX `idx_adm_roll` (`roll_number`),
  INDEX `idx_adm_status` (`status`),
  INDEX `idx_adm_dept` (`department_id`),
  INDEX `idx_adm_submitted_by` (`submitted_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- TABLE: excel_import_batches
-- Tracks Excel file upload batches by Faculty / Class Teacher.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `excel_import_batches` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `batch_reference` VARCHAR(40) NOT NULL UNIQUE COMMENT 'Unique batch identifier',
  `file_name` VARCHAR(255) NOT NULL,
  `file_path` VARCHAR(500) NOT NULL,
  `file_size_bytes` BIGINT NOT NULL,
  `total_rows` INT NOT NULL DEFAULT 0,
  `valid_rows` INT NOT NULL DEFAULT 0,
  `invalid_rows` INT NOT NULL DEFAULT 0,
  `status` VARCHAR(20) NOT NULL DEFAULT 'UPLOADED' COMMENT 'UPLOADED, VALIDATING, VALIDATED, IMPORTED, REJECTED, PARTIAL',
  `uploaded_by` BIGINT NOT NULL COMMENT 'FK to users (faculty)',
  `uploaded_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `completed_at` TIMESTAMP NULL,
  `error_report_path` VARCHAR(500) NULL,
  CONSTRAINT `fk_batch_uploaded_by` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  INDEX `idx_batch_status` (`status`),
  INDEX `idx_batch_uploaded_by` (`uploaded_by`),
  INDEX `idx_batch_uploaded_at` (`uploaded_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- TABLE: excel_validation_errors
-- Per-row, per-column validation errors produced by the ML service validator.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `excel_validation_errors` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `batch_id` BIGINT NOT NULL,
  `row_number` INT NOT NULL,
  `column_name` VARCHAR(100) NOT NULL,
  `error_description` TEXT NOT NULL,
  `suggested_correction` TEXT NULL,
  `cell_value` TEXT NULL,
  CONSTRAINT `fk_val_batch` FOREIGN KEY (`batch_id`) REFERENCES `excel_import_batches` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  INDEX `idx_val_batch` (`batch_id`),
  INDEX `idx_val_row` (`batch_id`, `row_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Indexes to support query performance (additive, safe on existing tables)
-- ---------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS `idx_users_role_status` ON `users` (`role_id`, `status`);
CREATE INDEX IF NOT EXISTS `idx_students_roll_dept` ON `students` (`roll_number`, `department_id`);
