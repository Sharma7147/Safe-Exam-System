-- Safe Examination System - PostgreSQL Schema

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    role VARCHAR(50) CHECK (role IN ('examiner', 'student')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create exams table
CREATE TABLE IF NOT EXISTS exams (
    id SERIAL PRIMARY KEY,
    examiner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration INTEGER NOT NULL,
    exam_link VARCHAR(500) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
    id SERIAL PRIMARY KEY,
    exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) CHECK (question_type IN ('mcq', 'subjective')),
    options JSONB,
    correct_answer VARCHAR(255),
    marks INTEGER DEFAULT 1,
    sequence INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create attempts table
CREATE TABLE IF NOT EXISTS attempts (
    id SERIAL PRIMARY KEY,
    exam_id INTEGER NOT NULL REFERENCES exams(id) ON DELETE CASCADE,
    student_email VARCHAR(255) NOT NULL,
    student_name VARCHAR(255),
    student_id VARCHAR(255),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    submitted_at TIMESTAMP,
    is_submitted BOOLEAN DEFAULT FALSE,
    total_score FLOAT,
    violation_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create answers table
CREATE TABLE IF NOT EXISTS answers (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    question_id INTEGER NOT NULL REFERENCES questions(id),
    answer_text TEXT,
    is_correct BOOLEAN,
    score_obtained FLOAT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create violations table
CREATE TABLE IF NOT EXISTS violations (
    id SERIAL PRIMARY KEY,
    attempt_id INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
    violation_type VARCHAR(100),
    violation_count INTEGER,
    logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_exams_examiner_id ON exams(examiner_id);
CREATE INDEX IF NOT EXISTS idx_exams_exam_link ON exams(exam_link);
CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id);
CREATE INDEX IF NOT EXISTS idx_attempts_exam_id ON attempts(exam_id);
CREATE INDEX IF NOT EXISTS idx_answers_attempt_id ON answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_violations_attempt_id ON violations(attempt_id);

-- SAMPLE DATA

-- Insert sample examiner
INSERT INTO users (email, username, password_hash, full_name, role)
VALUES
  ('examiner@safe-exam.com', 'examiner1', '$2b$12$abcd1234567890abcd1234567890abcd1234567890abcd1234567890', 'Prof. John Smith', 'examiner'),
  ('student@safe-exam.com', 'student1', '$2b$12$abcd1234567890abcd1234567890abcd1234567890abcd1234567890', 'Jane Doe', 'student')
ON CONFLICT DO NOTHING;

-- Insert sample exam
INSERT INTO exams (examiner_id, title, description, duration, exam_link, is_active)
VALUES
  (1, 'Math Fundamentals Quiz', 'Basic mathematics assessment covering algebra and geometry', 30, 'math-fundamentals-2026', TRUE),
  (1, 'Physics 101 Midterm', 'Mechanics and thermodynamics concepts', 45, 'physics-101-midterm', TRUE)
ON CONFLICT DO NOTHING;

-- Insert sample questions for exam 1
INSERT INTO questions (exam_id, question_text, question_type, options, correct_answer, marks, sequence)
VALUES
  (1, 'What is 2 + 2?', 'mcq', '{"A": "3", "B": "4", "C": "5", "D": "6"}', 'B', 1, 1),
  (1, 'What is the square root of 25?', 'mcq', '{"A": "4", "B": "5", "C": "6", "D": "7"}', 'B', 1, 2),
  (1, 'Solve for x: 2x + 3 = 7', 'subjective', NULL, NULL, 2, 3),
  (1, 'Define a prime number', 'subjective', NULL, NULL, 2, 4)
ON CONFLICT DO NOTHING;

-- Insert sample questions for exam 2
INSERT INTO questions (exam_id, question_text, question_type, options, correct_answer, marks, sequence)
VALUES
  (2, 'What is the SI unit of force?', 'mcq', '{"A": "Kilogram", "B": "Newton", "C": "Joule", "D": "Watt"}', 'B', 1, 1),
  (2, 'At what temperature does water freeze?', 'mcq', '{"A": "0°C", "B": "100°C", "C": "32°F", "D": "273K"}', 'A', 1, 2),
  (2, 'Explain the concept of acceleration', 'subjective', NULL, NULL, 3, 3)
ON CONFLICT DO NOTHING;
