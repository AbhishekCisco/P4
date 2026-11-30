# SQL Database Learning: MySQL Fundamentals

This lesson uses MySQL 8 and an employee table to practice SQL commands. It is separate from the repository's SQLite application.

## SQL command categories

| Category | Full form | Purpose |
|---|---|---|
| DDL | Data Definition Language | Defines database structure |
| DML | Data Manipulation Language | Manipulates table data |
| DQL | Data Query Language | Retrieves data |
| DCL | Data Control Language | Manages permissions |
| TCL | Transaction Control Language | Manages transactions |

This lesson focuses on DDL and DML, with `SELECT` as a DQL example. Some documentation, including MySQL's, also classifies `SELECT` as DML.

## Getting started

Start the MySQL service and connect with an account allowed to create databases and tables:

```bash
sudo systemctl start mysql
mysql -u root -p
```

Enter your MySQL password at the prompt. Alternatively, use an appropriately privileged development account. Do not put passwords in commands or commit them to source control.

Run the examples in this guide in order, or run the accompanying [practice.sql](practice.sql) from a terminal:

```bash
mysql -u root -p < SQL_Database_Learning/practice.sql
```

The command above assumes your terminal is at the repository root. The script creates `sql_learning_lab`, changes and deletes its sample data, and leaves an empty `employees` table at the end. It deliberately fails if a database with that name already exists; choose a different name in the script and commands if needed. Do not run these exercises against a database containing data you need.

## 1. DDL: Data Definition Language

DDL creates, changes, and removes database objects such as databases, tables, indexes, and views. It primarily deals with database structure, or schema.

| Command | Description |
|---|---|
| `CREATE` | Creates a database or table |
| `ALTER` | Modifies an existing table structure |
| `RENAME` | Renames an existing table |
| `TRUNCATE` | Removes all records from a table |
| `DROP` | Deletes a database or table |

### 1.1 CREATE

Create and select a dedicated database, and inspect the databases available to your account:

```sql
CREATE DATABASE sql_learning_lab;
SHOW DATABASES;
USE sql_learning_lab;
```

For example, `CREATE DATABASE company_db;` or `CREATE DATABASE CISCO;` creates databases with those names instead. Creating a database requires the appropriate privilege; `USE` selects a database for subsequent statements.

Create and inspect an employee table:

```sql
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
```

| Column | Data type | Constraint |
|---|---|---|
| `emp_id` | `INT` | Primary key, auto-increment |
| `emp_name` | `VARCHAR(100)` | Not null |
| `email` | `VARCHAR(100)` | Unique |
| `department` | `VARCHAR(50)` | None |
| `salary` | `DECIMAL(10,2)` | None |
| `joining_date` | `DATE` | None |

### 1.2 ALTER

`ALTER TABLE` changes an existing table without recreating it manually:

```sql
ALTER TABLE employees ADD phone VARCHAR(15);

ALTER TABLE employees
ADD city VARCHAR(50),
ADD age INT;

ALTER TABLE employees MODIFY salary DECIMAL(12,2);
ALTER TABLE employees RENAME COLUMN phone TO mobile;
ALTER TABLE employees DROP COLUMN age;
ALTER TABLE employees ALTER COLUMN city SET DEFAULT 'Mumbai';
```

The default applies when an insert omits `city`; explicitly inserting `NULL` is different.

### 1.3 RENAME

Rename the table and then restore its name for the remaining exercises:

```sql
RENAME TABLE employees TO employee_details;
RENAME TABLE employee_details TO employees;
```

### 1.4 TRUNCATE

```sql
TRUNCATE TABLE employees;
```

This removes all rows while keeping the table structure. It does not accept a `WHERE` clause, resets the `AUTO_INCREMENT` counter, and cannot be rolled back using a normal MySQL transaction. It is generally faster than deleting every row with `DELETE`. In the exercise sequence above, the table is still empty.

### 1.5 DROP

`DROP` removes the object itself, including its data. Do **not** run these commands until you are finished with the exercises:

```sql
DROP TABLE employees;
DROP DATABASE sql_learning_lab;
```

Dropping the database also removes its tables; the table drop is not required first. The practice script does not run either command.

## 2. DML: Data Manipulation Language

DML inserts, updates, and deletes records in existing tables.

| Command | Description |
|---|---|
| `INSERT` | Inserts new records |
| `UPDATE` | Modifies existing records |
| `DELETE` | Deletes existing records |

### 2.1 INSERT and SELECT

Insert one employee, then insert several at once:

```sql
INSERT INTO employees
(emp_name, email, department, salary, joining_date)
VALUES
('Rahul', 'rahul@gmail.com', 'IT', 50000, '2026-01-10');

INSERT INTO employees
(emp_name, email, department, salary, joining_date)
VALUES
('Priya', 'priya@gmail.com', 'HR', 45000, '2026-02-15'),
('Amit', 'amit@gmail.com', 'IT', 65000, '2026-03-20'),
('Neha', 'neha@gmail.com', 'Finance', 55000, '2026-04-10'),
('Rohit', 'rohit@gmail.com', 'IT', 75000, '2026-05-12');

SELECT * FROM employees ORDER BY emp_id;
```

Expected values for the main columns on a fresh table:

| emp_id | emp_name | department | salary |
|---|---|---|---|
| 1 | Rahul | IT | 50000.00 |
| 2 | Priya | HR | 45000.00 |
| 3 | Amit | IT | 65000.00 |
| 4 | Neha | Finance | 55000.00 |
| 5 | Rohit | IT | 75000.00 |

`SELECT *` also displays the other columns, including the default `city` and the nullable `mobile`.

### 2.2 UPDATE

Modify one employee, multiple columns, a department, and finally every row:

```sql
UPDATE employees SET salary = 60000 WHERE emp_id = 1;

UPDATE employees
SET salary = 70000, department = 'Engineering'
WHERE emp_id = 3;

UPDATE employees SET salary = salary * 1.10 WHERE department = 'IT';

UPDATE employees SET salary = salary + 5000;
```

Without `WHERE`, an update changes every row. MySQL Workbench's safe update mode may block updates without a key-based condition; run the exercises with the command-line client, or adjust that mode only for your lab session. Since Amit is moved to Engineering first, the 10% IT increase does not apply to him.

### 2.3 DELETE

```sql
DELETE FROM employees WHERE emp_id = 2;
DELETE FROM employees WHERE salary < 40000;
DELETE FROM employees;
```

The second statement has no matching rows with the sample data at this point. The last statement deletes every remaining row but keeps the table structure. Like broad updates, deletes may be blocked by Workbench's safe update mode.

When finished, inspect the empty table with `SELECT * FROM employees;` and remove the lab database with `DROP DATABASE sql_learning_lab;` only if you no longer need it.

## 3. Relational Database Design and Normalization

Database design organizes data into tables, establishes relationships, and uses constraints to support integrity, consistency, and efficient retrieval. Normalization uses the business rules and functional dependencies of the data to reduce duplication and update, insertion, and deletion anomalies.

### 3.1 Database design fundamentals

| Concept | Description | Example |
|---|---|---|
| Entity | A real-world object represented by data | An employee or department |
| Attribute | A property of an entity | Employee name or salary |
| Primary key | The chosen key that uniquely identifies each row; it cannot be `NULL` | `employees.emp_id` |
| Foreign key | Column or columns that refer to a key in another table, or the same table | `employees.dept_id` references `departments.dept_id` |
| Composite key | A key made of multiple columns | `(emp_id, project_id)` |
| Candidate key | A minimal set of columns that uniquely identifies a row | `emp_id`, assuming employee IDs are unique |
| Unique constraint | Prevents duplicate non-`NULL` values in a constrained column or combination | A unique employee email |
| Referential integrity | Ensures non-`NULL` foreign-key values refer to existing rows | A department ID must exist before an employee can reference it |
| Cardinality | The number of rows that can participate in a relationship | One department can have many employees |

MySQL permits multiple `NULL` values in a `UNIQUE` column. A nullable foreign key can also be `NULL`, meaning the relationship is absent. A candidate key is minimal: removing any of its columns would make it unable to uniquely identify a row.

### 3.2 Types of relationships

| Relationship | Meaning | Example |
|---|---|---|
| One-to-one | Each row is related to at most one row on the other side | An employee and an optional unique employee profile |
| One-to-many | One parent can have many children; each child refers to at most one parent | One department has many employees |
| Many-to-many | Rows on each side can relate to multiple rows on the other side | Employees and projects, connected by `employee_projects` |
| Self-referencing | Rows in a table relate to other rows in the same table | An employee can have another employee as manager |

In this lab, a department can have zero or more employees, and an employee can have zero or one department. A manager can have many direct reports, while an employee can have zero or one manager. The junction table stores each employee-project assignment and its own attributes, such as hours worked.

### 3.3 Normalization case study

Start with this unnormalized employee-project data, where `projects` contains a list:

| emp_id | emp_name | dept_id | dept_name | projects |
|---|---|---|---|---|
| 101 | Rahul | 10 | IT | NetPulse, Banking |
| 102 | Amit | 10 | IT | NetPulse |
| 103 | Priya | 20 | HR | HR Portal |

Lists are difficult to join, search, or update reliably. Repeated department and project details can also become inconsistent. The following transformation assumes each employee has one department and each project ID identifies one project.

**First Normal Form (1NF)**

Keep one atomic value per column and remove repeating groups. Give each employee-project assignment its own row:

| emp_id | emp_name | dept_id | dept_name | project_id | project_name |
|---|---|---|---|---|---|
| 101 | Rahul | 10 | IT | P01 | NetPulse |
| 101 | Rahul | 10 | IT | P02 | Banking |
| 102 | Amit | 10 | IT | P01 | NetPulse |
| 103 | Priya | 20 | HR | P03 | HR Portal |

Assuming an employee appears at most once per project, the composite primary key is `PRIMARY KEY (emp_id, project_id)`. Each row represents an assignment, not a unique employee.

**Second Normal Form (2NF)**

A table must already be in 1NF, and each non-key attribute must depend on the whole candidate key, not only part of it. In this example the partial dependencies are:

```text
emp_id     -> emp_name, dept_id, dept_name
project_id -> project_name
```

Split the assignments into these tables:

| Table | Columns |
|---|---|
| `employees` | `emp_id`, `emp_name`, `dept_id`, `dept_name` |
| `projects` | `project_id`, `project_name` |
| `employee_projects` | `emp_id`, `project_id` |

**Third Normal Form (3NF)**

For this case, remove the transitive dependency between non-key attributes in the employee table:

```text
emp_id -> dept_id -> dept_name
```

The department name depends on the department ID, rather than describing the employee independently. Move department details to `departments` and keep `dept_id` as a foreign key in `employees`. More generally, 3NF requires that for every nontrivial functional dependency, its determinant is a superkey or its dependent is a prime attribute, part of some candidate key. The simple non-key dependency above violates that rule.

The final schema also adds salary, manager, dates, locations, budgets, and assignment hours for practical exercises. The case study's `P01`-style identifiers are illustrative; the MySQL lab below uses integer project IDs.

### 3.4 Normalized ER diagram

```mermaid
erDiagram
    DEPARTMENTS o|--o{ EMPLOYEES : contains
    EMPLOYEES o|--o{ EMPLOYEES : manages
    EMPLOYEES ||--o{ EMPLOYEE_PROJECTS : assigned
    PROJECTS ||--o{ EMPLOYEE_PROJECTS : includes
    DEPARTMENTS {
        int dept_id PK
        varchar dept_name
        varchar location
    }
    EMPLOYEES {
        int emp_id PK
        varchar emp_name
        decimal salary
        int dept_id FK
        int manager_id FK
        date joining_date
    }
    PROJECTS {
        int project_id PK
        varchar project_name
        decimal budget
    }
    EMPLOYEE_PROJECTS {
        int emp_id PK, FK
        int project_id PK, FK
        date assigned_date
        int hours_worked
    }
```

An assignment must reference an existing employee and project. The composite primary key prevents duplicate pairs, while allowing each employee or project to have multiple assignments. Department and manager references are optional in this schema.

## 4. Practical MySQL Database Setup

This is a **separate database** from the earlier `sql_learning_lab`: both contain an `employees` table, but their columns are different. Use `company_db` for the normalized schema and join exercises below. Do not select or modify an existing database with data you need.

The complete, commented [normalized_company.sql](normalized_company.sql) creates the database and runs all examples. From the repository root:

```bash
mysql -u root -p < SQL_Database_Learning/normalized_company.sql
```

Use an account with permission to create the database and its tables. The script does not drop the database, and `CREATE DATABASE company_db` fails if it already exists. To use a different name, change the `CREATE DATABASE` and `USE` statements consistently. A failed run can leave a partially created database; inspect it before deciding whether to remove it. In Workbench, run the script as a whole in a fresh query tab, not just a highlighted subset after a failed creation.

### 4.1 Create the database

```sql
CREATE DATABASE company_db;
USE company_db;
```

### 4.2 Create the tables

Create departments first, followed by employees, projects, and the junction table. Foreign keys require their referenced tables to exist first.

```sql
CREATE TABLE departments (
    dept_id INT PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL,
    location VARCHAR(100)
);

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

CREATE TABLE projects (
    project_id INT PRIMARY KEY,
    project_name VARCHAR(100) NOT NULL,
    budget DECIMAL(12,2)
);

CREATE TABLE employee_projects (
    emp_id INT,
    project_id INT,
    assigned_date DATE,
    hours_worked INT DEFAULT 0,
    PRIMARY KEY (emp_id, project_id),
    FOREIGN KEY (emp_id) REFERENCES employees(emp_id),
    FOREIGN KEY (project_id) REFERENCES projects(project_id)
);
```

`salary` is required; `dept_id`, `manager_id`, and `joining_date` are optional. `hours_worked` defaults to zero when omitted. The composite primary key makes both assignment IDs non-null. The self-referencing manager foreign key requires an existing manager row when a non-null manager ID is inserted.

### 4.3 Insert sample data

Insert departments and the manager rows first, then employees who reference those managers. Next insert projects and their assignments:

```sql
INSERT INTO departments (dept_id, dept_name, location) VALUES
    (10, 'IT', 'Bangalore'),
    (20, 'HR', 'Mumbai'),
    (30, 'Finance', 'Delhi'),
    (40, 'Sales', 'Pune'),
    (50, 'Research', 'Hyderabad');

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
```

Verify the schema and data:

```sql
SHOW TABLES;
SELECT * FROM employees ORDER BY emp_id;
SELECT * FROM departments ORDER BY dept_id;
SELECT * FROM projects ORDER BY project_id;
SELECT * FROM employee_projects ORDER BY emp_id, project_id;
```

There should be 9 employees, 5 departments, 5 projects, and 9 assignments. Research has no employees, AI Research has no assignments, and Vijay and Sneha have no project assignments.

## 5. Writing Complex SQL Queries

Run these queries in `company_db` after loading the sample data. Join conditions match related rows using their keys; table aliases such as `e` and `d` keep the queries concise.

### 5.1 Types of joins

| Join | Result |
|---|---|
| `INNER JOIN` | Only matching rows from both sides |
| `LEFT JOIN` | Every left row and any matching right rows; otherwise right columns are `NULL` |
| `RIGHT JOIN` | Every right row and any matching left rows; otherwise left columns are `NULL` |
| Full outer join | All matching and unmatched rows from both sides |
| Self join | A table joined to itself using different aliases |

MySQL does not directly support `FULL OUTER JOIN`; combine a left join with unmatched rows from a right join using `UNION ALL`.

### 5.2 INNER JOIN: employees and departments

```sql
SELECT e.emp_id, e.emp_name, e.salary, d.dept_name, d.location
FROM employees e
INNER JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;
```

Expected results:

| emp_id | emp_name | salary | dept_name | location |
|---|---|---|---|---|
| 101 | Rahul | 120000.00 | IT | Bangalore |
| 102 | Amit | 75000.00 | IT | Bangalore |
| 103 | Priya | 90000.00 | HR | Mumbai |
| 104 | Neha | 60000.00 | HR | Mumbai |
| 105 | Ravi | 110000.00 | Finance | Delhi |
| 106 | Karan | 85000.00 | IT | Bangalore |
| 107 | Anjali | 70000.00 | Finance | Delhi |
| 108 | Vijay | 65000.00 | Sales | Pune |

Sneha is excluded because her department ID is `NULL`; Research is excluded because it has no matching employees.

### 5.3 LEFT JOIN: all employees

```sql
SELECT e.emp_id, e.emp_name, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY e.emp_id;
```

All nine employees appear. Sneha's `dept_name` is `NULL` because she has no matching department.

Find employees with no project assignments using an anti-join:

```sql
SELECT e.emp_id, e.emp_name
FROM employees e
LEFT JOIN employee_projects ep ON e.emp_id = ep.emp_id
WHERE ep.emp_id IS NULL
ORDER BY e.emp_id;
```

| emp_id | emp_name |
|---|---|
| 108 | Vijay |
| 109 | Sneha |

`ep.emp_id` is non-null for real assignment rows, so a `NULL` here indicates that no assignment matched.

### 5.4 RIGHT JOIN: all departments

```sql
SELECT e.emp_name, d.dept_name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.dept_id
ORDER BY d.dept_id, e.emp_id;
```

Every department appears, including Research with a `NULL` employee name. Departments with multiple employees produce multiple rows. Sneha is not included because she does not match a department.

### 5.5 FULL OUTER JOIN in MySQL

```sql
SELECT e.emp_name, d.dept_name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.dept_id
UNION ALL
SELECT e.emp_name, d.dept_name
FROM employees e
RIGHT JOIN departments d ON e.dept_id = d.dept_id
WHERE e.emp_id IS NULL;
```

The left join returns all employees and their matches. The second branch adds only departments with no matching employee, so matched rows are not duplicated by the union. For the sample data there are 10 rows: eight matched employees, Sneha with a `NULL` department, and Research with a `NULL` employee. `UNION ALL` preserves legitimate duplicate-valued rows; results have no guaranteed order without a final `ORDER BY`.

### 5.6 SELF JOIN: employees and managers

```sql
SELECT e.emp_name AS employee, m.emp_name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id;
```

| employee | manager |
|---|---|
| Rahul | NULL |
| Amit | Rahul |
| Priya | NULL |
| Neha | Priya |
| Ravi | NULL |
| Karan | Rahul |
| Anjali | Ravi |
| Vijay | NULL |
| Sneha | NULL |

The left join keeps employees without managers; `e` and `m` are two roles for the same table.

### 5.7 Joining multiple tables

```sql
SELECT e.emp_name, d.dept_name, p.project_name, ep.hours_worked
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
JOIN employee_projects ep ON e.emp_id = ep.emp_id
JOIN projects p ON ep.project_id = p.project_id
ORDER BY e.emp_name, p.project_id;
```

| emp_name | dept_name | project_name | hours_worked |
|---|---|---|---|
| Amit | IT | NetPulse | 160 |
| Amit | IT | Banking Platform | 80 |
| Anjali | Finance | Analytics Dashboard | 130 |
| Karan | IT | NetPulse | 150 |
| Karan | IT | Analytics Dashboard | 90 |
| Neha | HR | HR Portal | 140 |
| Priya | HR | HR Portal | 100 |
| Rahul | IT | NetPulse | 120 |
| Ravi | Finance | Banking Platform | 110 |

Each result represents an assignment. The inner joins exclude employees without departments or assignments and projects without assignments. A different choice of outer joins is needed if those unmatched rows should also appear.

### 5.8 GROUP BY and aggregate functions

`GROUP BY` combines rows into groups. Aggregate functions calculate a value for each group: `COUNT` counts rows or non-`NULL` values, `SUM` adds values, and `AVG` calculates their mean. `MIN` and `MAX` find the smallest and largest values. Except for `COUNT(*)`, these functions ignore `NULL` inputs.

Count employees and calculate total and average salary in every department:

```sql
SELECT d.dept_name, COUNT(e.emp_id) AS employee_count,
       SUM(e.salary) AS total_salary, ROUND(AVG(e.salary), 2) AS average_salary
FROM departments d
LEFT JOIN employees e ON d.dept_id = e.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY d.dept_id;
```

| Department | Employee count | Total salary | Average salary |
|---|---:|---:|---:|
| IT | 3 | 280000 | 93333.33 |
| HR | 2 | 150000 | 75000.00 |
| Finance | 2 | 180000 | 90000.00 |
| Sales | 1 | 65000 | 65000.00 |
| Research | 0 | NULL | NULL |

The left join retains Research even though it has no employees. `COUNT(e.emp_id)` counts only matched employees; `COUNT(*)` would count the unmatched placeholder row as one. `SUM` and `AVG` return `NULL` when there are no non-`NULL` inputs. Use `COALESCE(SUM(e.salary), 0)` when a zero total is more useful. Sneha is not included because she has no department.

### 5.9 HAVING

Find departments whose average salary is greater than 80,000:

```sql
SELECT d.dept_name, AVG(e.salary) AS average_salary
FROM employees e
JOIN departments d ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name
HAVING AVG(e.salary) > 80000
ORDER BY d.dept_id;
```

| Department | Average salary |
|---|---:|
| IT | 93333.33 (rounded for display) |
| Finance | 90000 |

| `WHERE` | `HAVING` |
|---|---|
| Filters individual rows before grouping | Filters groups after grouping |
| Cannot directly filter an aggregate calculated at the same query level | Can filter aggregate results |

For example, `WHERE e.salary > 80000` would remove lower-paid employees *before* calculating each average, answering a different question. The inner join also excludes departments without employees.

### 5.10 Subqueries

A subquery is a query inside another statement. Find employees earning more than the company-wide average:

```sql
SELECT emp_name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY emp_id;
```

The inner query returns one average across all nine employees, including Sneha: approximately 81,111.11. The outer query compares each employee's salary to that value. Rahul, Priya, Ravi, and Karan qualify.

### 5.11 Correlated subqueries

Find employees earning more than their own department's average:

```sql
SELECT e.emp_name, e.salary, e.dept_id
FROM employees e
WHERE e.salary > (
    SELECT AVG(e2.salary) FROM employees e2 WHERE e2.dept_id = e.dept_id
)
ORDER BY e.emp_id;
```

The inner query references the outer employee's `dept_id`, so its result depends on the outer row. Rahul, Priya, and Ravi qualify. Sneha has no department: `NULL = NULL` is unknown, so the subquery finds no matching department rows and its average is `NULL`.

### 5.12 Common table expressions (CTEs)

A CTE names a temporary result for use within a single SQL statement. This version computes department averages first, then joins them to employees:

```sql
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
```

This returns the same three employees as the correlated query. The CTE can make a multi-step query easier to read; it is not inherently faster. The `NULL` department group does not match Sneha in the join.

### 5.13 Window functions

Unlike `GROUP BY`, window functions keep individual rows while calculating over related rows. Rank salaries within each department:

```sql
SELECT emp_name, dept_id, salary,
       RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS salary_rank
FROM employees
ORDER BY dept_id, salary_rank, emp_id;
```

`PARTITION BY` starts a new ranking for each department; the window's `ORDER BY` ranks higher salaries first. The final `ORDER BY` controls display order. Employees without a department form their own `NULL` partition.

| IT employee | Department ID | Salary | Rank |
|---|---:|---:|---:|
| Rahul | 10 | 120000 | 1 |
| Karan | 10 | 85000 | 2 |
| Amit | 10 | 75000 | 3 |

Ranking functions differ when salaries tie:

| Salary | `ROW_NUMBER()` | `RANK()` | `DENSE_RANK()` |
|---:|---:|---:|---:|
| 120000 | 1 | 1 | 1 |
| 90000 | 2 | 2 | 2 |
| 90000 | 3 | 2 | 2 |
| 75000 | 4 | 4 | 3 |

`ROW_NUMBER` assigns a unique number to each row; add a unique tie-breaker to its window ordering for deterministic numbering. `RANK` leaves gaps after ties; `DENSE_RANK` does not. This tie example is illustrative, not the current lab data.

Find the top two distinct salary levels in each department, including everyone tied at those levels:

```sql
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
```

The CTE is needed because the window result cannot be filtered in the same query level's `WHERE`. This returns seven employees: Rahul, Karan, Priya, Neha, Ravi, Anjali, and Vijay. It excludes Sneha, and a department can return more than two employees if salaries tie.

### 5.14 Project utilization report

Report each project's budget, employee count, total hours, and average hours per assignment:

```sql
SELECT p.project_id, p.project_name, p.budget,
       COUNT(ep.emp_id) AS employee_count,
       COALESCE(SUM(ep.hours_worked), 0) AS total_hours,
       COALESCE(ROUND(AVG(ep.hours_worked), 2), 0) AS average_hours
FROM projects p
LEFT JOIN employee_projects ep ON p.project_id = ep.project_id
GROUP BY p.project_id, p.project_name, p.budget
ORDER BY total_hours DESC, p.project_id;
```

| Project | Budget | Employees | Total hours | Average hours |
|---|---:|---:|---:|---:|
| NetPulse | 500000 | 3 | 430 | 143.33 |
| HR Portal | 300000 | 2 | 240 | 120 |
| Analytics Dashboard | 600000 | 2 | 220 | 110 |
| Banking Platform | 800000 | 2 | 190 | 95 |
| AI Research | 900000 | 0 | 0 | 0 |

The left join keeps unassigned projects. `COALESCE` replaces `NULL` aggregates with zero. Because each employee-project pair is unique, counting assignment employee IDs also counts employees. `AVG` ignores `NULL` hours; a zero average for an empty project is a reporting choice, not a measured average.

## 6. SQL Query Optimization

### 6.1 What is query optimization?

Optimization improves a query's performance and resource use while preserving its result. Depending on the workload, goals include less execution time, CPU and memory use, disk I/O, rows examined, network traffic, and database server workload. Measure first: the best change depends on data size, indexes, selectivity, and server conditions.

### 6.2 How query execution works

MySQL parses and validates SQL, then its optimizer evaluates possible access paths and join orders using available indexes and statistics. The chosen execution plan is run by the storage engine and the results are returned to the client. A useful *logical* order for reasoning about a query is `FROM`/`JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, then `ORDER BY` and `LIMIT`; the physical execution plan can differ.

Use `EXPLAIN` to inspect the chosen plan. In MySQL 8.0.18 and later, `EXPLAIN ANALYZE` executes the query and reports actual timing and row counts, so use care with expensive queries. Plans can change as data and statistics change.

### 6.3 Understanding indexes

An index provides an access path to find matching records without necessarily scanning every table row, much like a book index. Without a suitable index, MySQL may scan the table and test each row. With one, it may locate matching index entries and then fetch the corresponding rows. Indexes consume storage and add work to inserts, updates, and deletes; low-selectivity predicates or small tables may still be faster to scan.

### 6.4 Create, inspect, and remove an index

After loading the normalized lab, compare plans for the same query before and after creating an index:

```sql
EXPLAIN SELECT * FROM employees WHERE salary = 85000;
CREATE INDEX idx_employee_salary ON employees(salary);
SHOW INDEX FROM employees;
EXPLAIN SELECT * FROM employees WHERE salary = 85000;
DROP INDEX idx_employee_salary ON employees;
```

In `EXPLAIN`, inspect `key` for the index chosen, `type` for the access method, and `rows` for an estimated number of rows examined. `SHOW INDEX` lists available indexes, not necessarily those used by a query. With only nine employees, the optimizer may choose a table scan even after the index is created. `SELECT *` also fetches all columns; request only needed columns to reduce returned data. The final statement removes only the index created for this exercise. `CREATE INDEX` requires the appropriate privileges and fails if that index name already exists.

### 6.5 Types of indexes

| Index | Description |
|---|---|
| Primary key index | Supports lookups by primary key and enforces uniqueness |
| Unique index | Prevents duplicate non-`NULL` indexed values |
| Single-column index | Indexes one column, such as `salary` |
| Composite index | Indexes multiple columns; column order affects which queries can use it |
| Full-text index | Supports MySQL full-text searches on suitable text columns |
| Covering index | An index containing all columns needed by a particular query, avoiding table-row lookups |

A covering index is a property of an index *for a particular query*, not a separate index declaration. For example, an index on `(dept_id, salary)` may help queries filtering on `dept_id` and reading `salary`; its usefulness depends on the query and plan.

## 7. Run the Advanced Exercises

First run [normalized_company.sql](normalized_company.sql) once as described in section 4. Then, from the repository root, run:

```bash
mysql -u root -p < SQL_Database_Learning/advanced_queries.sql
```

The script selects `company_db`, runs the examples in sections 5.8 through 5.14, and creates and drops the temporary salary index. It does not create the sample database or alter its rows. If you chose a different lab database name, change the script's `USE` statement. Run it only against your own lab database; an error after creating the index may leave that index in place, so inspect it before rerunning. When finished with all normalized exercises, remove the lab only if it contains no data you need: `DROP DATABASE company_db;`.