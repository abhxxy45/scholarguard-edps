-- =====================================================================
-- Early Dropout Prediction System (EDPS)
-- Database Initialization Script
-- Isolation Notice: This script ONLY affects the 'edps' database.
-- =====================================================================

-- 1. Create database if it does not already exist
CREATE DATABASE IF NOT EXISTS `edps`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 2. Switch to edps database context
USE `edps`;

-- 3. Verification table to test initial backend connectivity
CREATE TABLE IF NOT EXISTS `system_initialization_log` (
  `id` BIGINT AUTO_INCREMENT PRIMARY KEY,
  `component` VARCHAR(50) NOT NULL,
  `message` VARCHAR(255) NOT NULL,
  `initialized_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Log initial database creation event
INSERT INTO `system_initialization_log` (`component`, `message`)
VALUES ('DATABASE', 'EDPS database initialized successfully in isolated scope.');
