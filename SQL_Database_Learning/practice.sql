-- Run only against a MySQL server where sql_learning_lab does not already exist.
-- This creates a lab database and deletes its sample rows; it does not drop the database.
CREATE DATABASE sql_learning_lab;
SHOW DATABASES;
USE sql_learning_lab;

CREATE TABLE employees (
    emp_id INT PRIMARY KEY AUTO_INCREMENT,
    emp_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    department VARCHAR(50),
    salary DECIMAL(10,2),
    joining_date DATE
);

SHOW TABLES;
DESC employees;

ALTER TABLE employees ADD phone VARCHAR(15);
ALTER TABLE employees ADD city VARCHAR(50), ADD age INT;
ALTER TABLE employees MODIFY salary DECIMAL(12,2);
ALTER TABLE employees RENAME COLUMN phone TO mobile;
ALTER TABLE employees DROP COLUMN age;
ALTER TABLE employees ALTER COLUMN city SET DEFAULT 'Mumbai';

RENAME TABLE employees TO employee_details;
RENAME TABLE employee_details TO employees;
TRUNCATE TABLE employees;

INSERT INTO employees (emp_name, email, department, salary, joining_date)
VALUES ('Rahul', 'rahul@gmail.com', 'IT', 50000, '2026-01-10');

INSERT INTO employees (emp_name, email, department, salary, joining_date)
VALUES
    ('Priya', 'priya@gmail.com', 'HR', 45000, '2026-02-15'),
    ('Amit', 'amit@gmail.com', 'IT', 65000, '2026-03-20'),
    ('Neha', 'neha@gmail.com', 'Finance', 55000, '2026-04-10'),
    ('Rohit', 'rohit@gmail.com', 'IT', 75000, '2026-05-12');

SELECT * FROM employees ORDER BY emp_id;

UPDATE employees SET salary = 60000 WHERE emp_id = 1;
UPDATE employees SET salary = 70000, department = 'Engineering' WHERE emp_id = 3;
UPDATE employees SET salary = salary * 1.10 WHERE department = 'IT';
UPDATE employees SET salary = salary + 5000;
SELECT * FROM employees ORDER BY emp_id;

DELETE FROM employees WHERE emp_id = 2;
DELETE FROM employees WHERE salary < 40000;
DELETE FROM employees;
SELECT * FROM employees;