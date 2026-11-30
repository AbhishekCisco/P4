-- MySQL 8 lab: creates company_db, its schema, sample data, and query results.
-- Run only when company_db does not exist; no existing database is removed.
CREATE DATABASE company_db;
USE company_db;

-- Departments are stored once and referenced by employees.
CREATE TABLE departments (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL,
    location VARCHAR(100)
);

-- A department and a manager are optional; manager_id refers to another employee.
CREATE TABLE employees (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(100) NOT NULL,
    salary DECIMAL(10,2) NOT NULL,
    dept_id INT,
    manager_id INT,
    joining_date DATE,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id),
    FOREIGN KEY (manager_id) REFERENCES employees(emp_id)
);

-- Projects are independent entities with their own identifiers and budgets.
CREATE TABLE projects (
    project_id INT PRIMARY KEY,
    project_name VARCHAR(100) NOT NULL,
    budget DECIMAL(12,2)
);

-- The composite key prevents the same employee-project assignment twice.
CREATE TABLE employee_projects (
    emp_id INT,
    project_id INT,
    assigned_date DATE,
    hours_worked INT DEFAULT 0,
    PRIMARY KEY (emp_id, project_id),
    FOREIGN KEY (emp_id) REFERENCES employees(emp_id),
    FOREIGN KEY (project_id) REFERENCES projects(project_id)
);

INSERT INTO departments (dept_id, dept_name, location) VALUES
    (10, 'IT', 'Bangalore'),
    (20, 'HR', 'Mumbai'),
    (30, 'Finance', 'Delhi'),
    (40, 'Sales', 'Pune'),
    (50, 'Research', 'Hyderabad');

-- Insert managers first so their IDs exist before employees reference them.
INSERT INTO employees (emp_id, emp_name, salary, dept_id, manager_id, joining_date) VALUES
    (101, 'Rahul', 120000, 10, NULL, '2020-01-10'),
    (103, 'Priya', 90000, 20, NULL, '2021-03-15'),
    (105, 'Ravi', 110000, 30, NULL, '2019-06-20');

INSERT INTO employees (emp_id, emp_name, salary, dept_id, manager_id, joining_date) VALUES
    (102, 'Amit', 75000, 10, 101, '2023-02-01'),
    (104, 'Neha', 60000, 20, 103, '2024-01-10'),
    (106, 'Karan', 85000, 10, 101, '2022-08-15'),
    (107, 'Anjali', 70000, 30, 105, '2023-09-01'),
    (108, 'Vijay', 65000, 40, NULL, '2024-05-01'),
    (109, 'Sneha', 55000, NULL, NULL, '2025-01-01');

INSERT INTO projects (project_id, project_name, budget) VALUES
    (1001, 'NetPulse', 500000),
    (1002, 'Banking Platform', 800000),
    (1003, 'HR Portal', 300000),
    (1004, 'Analytics Dashboard', 600000),
    (1005, 'AI Research', 900000);

-- Each row connects one existing employee to one existing project.
INSERT INTO employee_projects (emp_id, project_id, assigned_date, hours_worked) VALUES
    (101, 1001, '2025-01-01', 120),
    (102, 1001, '2025-01-01', 160),
    (102, 1002, '2025-02-01', 80),
    (103, 1003, '2025-01-10', 100),
    (104, 1003, '2025-01-10', 140),
    (105, 1002, '2025-02-01', 110),
    (106, 1001, '2025-01-15', 150),
    (106, 1004, '2025-03-01', 90),
    (107, 1004, '2025-03-01', 130);

-- Verify all four tables and their sample data.
SHOW TABLES;
SELECT * FROM employees ORDER BY emp_id;
SELECT * FROM departments ORDER BY dept_id;
SELECT * FROM projects ORDER BY project_id;
SELECT * FROM employee_projects ORDER BY emp_id, project_id;

-- INNER JOIN: only employees with matching departments.
SELECT e.emp_id, e.emp_name, e.salary, d.dept_name, d.location
FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;

-- LEFT JOIN: every employee, including those without a department.
SELECT e.emp_id, e.emp_name, d.dept_name
FROM employees e LEFT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;

-- An unmatched assignment identifies an employee with no projects.
SELECT e.emp_id, e.emp_name
FROM employees e LEFT JOIN employee_projects ep ON e.emp_id = ep.emp_id
WHERE ep.emp_id IS NULL
ORDER BY e.emp_id;

-- RIGHT JOIN: every department, including those without employees.
SELECT e.emp_name, d.dept_name
FROM employees e RIGHT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY d.dept_id, e.emp_id;

-- MySQL has no FULL OUTER JOIN: add only unmatched right rows to the left join.
SELECT e.emp_name, d.dept_name
FROM employees e LEFT JOIN departments d ON e.dept_id = d.dept_id
UNION ALL
SELECT e.emp_name, d.dept_name
FROM employees e RIGHT JOIN departments d ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;

-- SELF JOIN: preserve employees without managers and display manager names.
SELECT e.emp_name AS employee, m.emp_name AS manager
FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id;

-- Join all four tables to report project assignments and hours.
SELECT e.emp_name, d.dept_name, p.project_name, ep.hours_worked
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
JOIN employee_projects ep ON e.emp_id = ep.emp_id
JOIN projects p ON ep.project_id = p.project_id
ORDER BY e.emp_name, p.project_id;