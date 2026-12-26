-- ============================================================
-- DIAGOCARE - Online Diagnostic Laboratory Booking System
-- MySQL Database Schema & Sample Seed Data
-- Database: diagocare_db
-- ============================================================

CREATE DATABASE IF NOT EXISTS diagocare_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE diagocare_db;

-- 1. Patients Table
CREATE TABLE patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_code VARCHAR(20) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(25) NOT NULL,
    date_of_birth DATE NOT NULL,
    gender ENUM('Male', 'Female', 'Other') NOT NULL,
    address VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Admins Table
CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    role_title VARCHAR(80) NOT NULL DEFAULT 'Laboratory Administrator',
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 3. Diagnostic Tests Table
CREATE TABLE diagnostic_tests (
    test_id INT AUTO_INCREMENT PRIMARY KEY,
    test_code VARCHAR(24) NOT NULL UNIQUE,
    test_name VARCHAR(120) NOT NULL,
    category VARCHAR(60) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    preparation_instructions VARCHAR(400) NOT NULL,
    report_turnaround VARCHAR(60) NOT NULL,
    sample_type VARCHAR(100) NOT NULL,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 4. Appointments Table
CREATE TABLE appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id VARCHAR(24) NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    test_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    time_slot VARCHAR(40) NOT NULL,
    collection_type ENUM('Lab Visit', 'Home Collection') NOT NULL DEFAULT 'Lab Visit',
    notes VARCHAR(400) DEFAULT '',
    status ENUM('Pending', 'Confirmed', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_appointments_test FOREIGN KEY (test_id) REFERENCES diagnostic_tests(test_id) ON DELETE RESTRICT,
    CONSTRAINT uq_active_slot UNIQUE (appointment_date, time_slot, status)
);

-- 5. Payments Table
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    payment_reference VARCHAR(32) NOT NULL UNIQUE,
    appointment_id INT NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('UPI (Demo)', 'Card Simulation', 'Net Banking (Demo)', 'Pay at Lab') NOT NULL,
    payment_status ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Pending',
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE RESTRICT,
    CONSTRAINT fk_payments_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE RESTRICT
);

-- 6. Diagnostic Reports Table
CREATE TABLE diagnostic_reports (
    report_id INT AUTO_INCREMENT PRIMARY KEY,
    report_code VARCHAR(32) NOT NULL UNIQUE,
    appointment_id INT NOT NULL UNIQUE,
    patient_id INT NOT NULL,
    test_id INT NOT NULL,
    report_date DATE NOT NULL,
    summary_result TEXT NOT NULL,
    result_parameters_json JSON NOT NULL,
    pathologist_name VARCHAR(120) NOT NULL,
    notes TEXT,
    attachment_path VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_reports_appointment FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id) ON DELETE RESTRICT,
    CONSTRAINT fk_reports_patient FOREIGN KEY (patient_id) REFERENCES patients(patient_id) ON DELETE RESTRICT,
    CONSTRAINT fk_reports_test FOREIGN KEY (test_id) REFERENCES diagnostic_tests(test_id) ON DELETE RESTRICT
);

-- ============================================================
-- Seed Diagnostic Tests
-- ============================================================
INSERT INTO diagnostic_tests
(test_code, test_name, category, description, price, preparation_instructions, report_turnaround, sample_type, is_popular)
VALUES
('TST-CBC', 'Complete Blood Count (CBC)', 'Hematology', 'Evaluates RBC, WBC, hemoglobin, hematocrit, and platelets to screen overall health.', 450.00, 'No fasting required. Stay hydrated.', '6-8 hours', 'EDTA Whole Blood', TRUE),
('TST-GLU', 'Blood Sugar Test', 'Diabetes Care', 'Measures fasting plasma glucose and HbA1c for diabetes screening and monitoring.', 300.00, '8-10 hours overnight fasting required.', '6 hours', 'Fluoride Plasma & EDTA Blood', TRUE),
('TST-THY', 'Thyroid Profile', 'Endocrinology', 'Measures total T3, T4, and ultrasensitive TSH to evaluate thyroid gland function.', 750.00, 'Morning sample recommended.', '12 hours', 'Serum', TRUE),
('TST-LIP', 'Lipid Profile', 'Cardiac Health', 'Full cholesterol panel including HDL, LDL, VLDL, and triglycerides.', 650.00, '10-12 hours overnight fasting required.', '12 hours', 'Serum', TRUE),
('TST-LFT', 'Liver Function Test', 'Biochemistry', 'Evaluates bilirubin, SGOT, SGPT, alkaline phosphatase, and serum proteins.', 700.00, '8 hours fasting recommended.', '12 hours', 'Serum', TRUE),
('TST-KFT', 'Kidney Function Test', 'Biochemistry', 'Evaluates urea, creatinine, uric acid, eGFR, and electrolytes.', 650.00, 'Stay well hydrated.', '12 hours', 'Serum', FALSE),
('TST-VTD', 'Vitamin D Test', 'Wellness', 'Measures 25-hydroxy Vitamin D for bone strength and immune support.', 1200.00, 'No special fasting required.', '24 hours', 'Serum', TRUE),
('TST-URN', 'Urine Test', 'Pathology', 'Routine and microscopic urinalysis to screen for infection or kidney markers.', 250.00, 'Mid-stream morning urine sample.', '4-6 hours', 'Mid-Stream Urine', FALSE);

-- Owner: Mohammed Rafiq | Helpline: 8778878693 | Email: rafiraheem09@gmail.com
-- Note: Generate your administrator BCrypt hash using PasswordUtil.java
-- and insert via:
-- INSERT INTO admins (full_name, email, role_title, password_hash)
-- VALUES ('Mohammed Rafiq', 'rafiraheem09@gmail.com', 'Owner & Administrator', '<BCRYPT_HASH>');
