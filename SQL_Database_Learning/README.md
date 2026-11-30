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