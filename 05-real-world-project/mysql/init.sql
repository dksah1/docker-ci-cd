-- Schema for the real-world project

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_username (username)
);

-- Seed an admin user (password: admin123)
-- bcrypt hash of "admin123"
INSERT INTO users (username, email, password, role) VALUES
    ('admin', 'admin@example.com', '$2a$10$YQ8jPJLz1QG9hD9gSQzQFeWv3FJXlZf2j.Q3mRYk2VKJ5X8Ky.kOe', 'admin');

-- Seed regular users (password: password123 for all)
INSERT INTO users (username, email, password, role) VALUES
    ('alice', 'alice@example.com', '$2a$10$YQ8jPJLz1QG9hD9gSQzQFeWv3FJXlZf2j.Q3mRYk2VKJ5X8Ky.kOe', 'user'),
    ('bob', 'bob@example.com', '$2a$10$YQ8jPJLz1QG9hD9gSQzQFeWv3FJXlZf2j.Q3mRYk2VKJ5X8Ky.kOe', 'user');
