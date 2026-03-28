-- This file runs automatically when the MySQL container starts for the first time
-- It's mounted into /docker-entrypoint-initdb.d/

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) DEFAULT 'General',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed some sample data
INSERT INTO products (name, price, category) VALUES
    ('Node.js in Action', 39.99, 'Books'),
    ('Docker Deep Dive', 34.99, 'Books'),
    ('Mechanical Keyboard', 149.99, 'Electronics'),
    ('USB-C Hub', 29.99, 'Electronics'),
    ('Standing Desk', 499.99, 'Furniture');
