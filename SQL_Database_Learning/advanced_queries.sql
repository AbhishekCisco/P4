-- MySQL 8: run normalized_company.sql first, then run this file.
USE company_db;

-- Department aggregates, including departments with no employees.
SELECT d.dept_name, COUNT(e.emp_id) AS employee_count,
       SUM(e.salary) AS total_salary, ROUND(AVG(e.salary), 2) AS average_salary
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY d.dept_id;

-- Filter grouped results by their average salary.
SELECT d.dept_name, AVG(e.salary) AS average_salary
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name
HAVING AVG(e.salary) > 80000
ORDER BY d.dept_id;

-- Employees earning more than the company-wide average.
SELECT emp_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY emp_id;

-- Employees earning more than their own department's average.
SELECT e.emp_name, e.salary, e.dept_id
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id
)
ORDER BY e.emp_id;

-- The same department-average comparison using a CTE.
WITH department_salary AS (
    SELECT dept_id, AVG(salary) AS avg_salary
    FROM employees
    GROUP BY dept_id
)
SELECT e.emp_name, e.salary, ds.avg_salary
FROM employees e
JOIN department_salary ds ON e.dept_id = ds.dept_id
WHERE e.salary > ds.avg_salary
ORDER BY e.emp_id;

-- Rank salaries within each department, retaining individual rows.
SELECT emp_name, dept_id, salary,
       RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS salary_rank
FROM employees
ORDER BY dept_id, salary_rank, emp_id;

-- Include ties at the top two distinct salary levels.
WITH ranked_employees AS (
    SELECT emp_id, emp_name, dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS salary_rank
    FROM employees
    WHERE dept_id IS NOT NULL
)
SELECT emp_name, dept_id, salary, salary_rank
FROM ranked_employees
WHERE salary_rank <= 2
ORDER BY dept_id, salary_rank, emp_id;

-- Include projects with no assignments in the utilization report.
SELECT p.project_id, p.project_name, p.budget,
       COUNT(ep.emp_id) AS employee_count,
       COALESCE(SUM(ep.hours_worked), 0) AS total_hours,
       COALESCE(ROUND(AVG(ep.hours_worked), 2), 0) AS average_hours
FROM projects p
LEFT JOIN employee_projects ep ON p.project_id = ep.project_id
GROUP BY p.project_id, p.project_name, p.budget
ORDER BY total_hours DESC, p.project_id;

-- Compare plans before and after creating a salary index.
EXPLAIN SELECT * FROM employees WHERE salary = 85000;
CREATE INDEX idx_employee_salary ON employees(salary);
SHOW INDEX FROM employees;
EXPLAIN SELECT * FROM employees WHERE salary = 85000;
DROP INDEX idx_employee_salary ON employees;