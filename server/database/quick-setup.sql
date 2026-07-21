-- Quick Setup Script for Taskify Database
-- Run this file with: psql -U postgres -f quick-setup.sql

-- Create database
DROP DATABASE IF EXISTS taskify_db;
CREATE DATABASE taskify_db;

-- Connect to the new database
\c taskify_db

-- Create tasks table
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time VARCHAR(20) DEFAULT '12:00 PM',
    completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX idx_tasks_date ON tasks(date);
CREATE INDEX idx_tasks_completed ON tasks(completed);
CREATE INDEX idx_tasks_category ON tasks(category);

-- Insert sample data
INSERT INTO tasks (title, category, date, time, completed) VALUES
('Design Taskify App Screens', 'Design', '2026-07-20', '10:00 AM', false),
('React Native Navigation Setup', 'Coding', '2026-07-20', '02:30 PM', false),
('Review Goals with Team', 'Management', '2026-07-21', '05:00 PM', false),
('Morning Workout', 'Health', '2026-07-22', '06:00 AM', false),
('Read 30 pages', 'Personal', '2026-07-19', '08:00 PM', true);

-- Display results
SELECT 'Database setup complete!' as status;
SELECT COUNT(*) as total_tasks FROM tasks;
SELECT * FROM tasks ORDER BY date DESC;
