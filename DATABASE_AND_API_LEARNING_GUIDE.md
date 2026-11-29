# Database and API Development: An All-in-One Learning Guide

This guide turns the accompanying workshop notes into a practical path from relational database fundamentals to a generated FastAPI service and a local MongoDB installation. It is designed to be read and followed from top to bottom.

> **Scope note:** The MySQL examples below are a standalone learning lab. The repository's existing [`employee_app/`](employee_app/) example uses SQLite; this guide does not change that application's database.

## TL;DR

1. Install MySQL Server and, optionally, MySQL Workbench.
2. Learn SQL's schema commands (DDL), data changes (DML), and queries (DQL) using a small employee table.
3. Normalize related data: remove partial dependencies for 2NF and transitive dependencies for 3NF.
4. Connect a FastAPI application to MySQL with SQLAlchemy, keeping database access, business logic, and HTTP routes separate.
5. Use Alembic to version schema changes; do not rely on `create_all()` to evolve an existing schema.
6. For an OpenAPI-first workflow, define and review the API contract before generating and implementing the FastAPI server.
7. Install MongoDB only when you need the document-database exercises; use `mongosh` or Compass to inspect it.

## Learning path

| Order | Topic | What you will be able to do |
|---|---|---|
| 1 | MySQL installation | Start a local relational database and connect to it |
| 2 | SQL fundamentals | Create a schema, inspect it, insert/query/update/delete rows |
| 3 | Normalization | Recognize and remove common data anomalies |
| 4 | FastAPI + SQLAlchemy + MySQL | Build a layered CRUD API backed by a relational database |
| 5 | Alembic | Safely track and apply database schema revisions |
| 6 | OpenAPI-first FastAPI | Design an API contract before implementing endpoints |
| 7 | MongoDB installation | Start a local document database and inspect it with CLI or GUI |

## Before you begin

- The installation commands in this guide target Ubuntu. The MySQL Workbench and MongoDB packages must match your Ubuntu release and CPU architecture.
- Use a supported Python version and create a virtual environment for each Python lab.
- Keep database credentials out of source control. Use a local `.env` file and add it to `.gitignore`.
- The examples use local development credentials and local services. Do not expose MySQL or MongoDB ports publicly without a deliberate security configuration.
- Make sure you understand any SQL statement before running it. In particular, `DROP`, `TRUNCATE`, `DELETE`, and broad `UPDATE` statements can destroy or alter data.

---

## 1. Install and start MySQL

### 1.1 Install MySQL Server on Ubuntu

```bash
sudo apt update
sudo apt install mysql-server -y
mysql --version
```

Start MySQL now and enable it to start after a reboot:

```bash
sudo systemctl start mysql
sudo systemctl enable mysql
sudo systemctl status mysql
```

Look for `Active: active (running)`. Press `q` to leave the status screen.

### 1.2 Connect to the local server

On Ubuntu, the initial administrative login commonly uses socket authentication:

```bash
sudo mysql
```

For the first SQL exercises, create a dedicated development account instead of changing the root account to a shared, predictable password:

```sql
CREATE DATABASE company_db;
CREATE USER 'sql_lab'@'localhost' IDENTIFIED BY 'replace-with-a-unique-local-password';
GRANT ALL PRIVILEGES ON company_db.* TO 'sql_lab'@'localhost';
```

Exit the MySQL prompt and test the new account:

```sql
EXIT;
```

```bash
mysql -u sql_lab -p company_db
```

Enter the password you chose when prompted. Avoid putting a password directly in a shell command: command history and process listings can expose it.

If you specifically need password-based root login for a disposable local lab, configure it intentionally and use a unique secret. Do not use a fixed password such as `root`, and do not use the MySQL root account from an application.

### 1.3 Optional: install MySQL Workbench

Workbench is a graphical client; it is not required to run MySQL or execute the SQL examples. Download the current MySQL Workbench `.deb` package from the [official MySQL Workbench downloads page](https://dev.mysql.com/downloads/workbench/). Choose the package that matches your Ubuntu release and architecture, then install the downloaded package:

```bash
cd ~/Downloads
sudo apt install ./mysql-workbench-community_<version>_ubuntu<release>_amd64.deb
```

Replace the package name with the exact downloaded filename. Launch it with:

```bash
mysql-workbench
```

Create a connection to `localhost` using the account you intend to use. For the SQL lab above, use `sql_lab`, not root.

---

## 2. SQL fundamentals with an employee table

SQL is often grouped into language categories. The categories are useful for learning, but some commands may be classified differently by different references.

| Category | Full name | Typical purpose | Examples |
|---|---|---|---|
| DDL | Data Definition Language | Define or change database objects | `CREATE`, `ALTER`, `DROP`, `TRUNCATE`, `RENAME` |
| DML | Data Manipulation Language | Insert, change, or remove rows | `INSERT`, `UPDATE`, `DELETE` |
| DQL | Data Query Language | Read data | `SELECT` |
| DCL | Data Control Language | Manage access | `GRANT`, `REVOKE` |
| TCL | Transaction Control Language | Control transactions | `START TRANSACTION`, `COMMIT`, `ROLLBACK` |

`SELECT` is commonly taught as DQL, although it is grouped with DML by some documentation.

### 2.1 Create and inspect a database and table (DDL)

Connect to MySQL and select the lab database:

```sql
SHOW DATABASES;
USE company_db;
```

Create an employee table:

```sql
CREATE TABLE employees (
    emp_id INT PRIMARY KEY AUTO_INCREMENT,
    emp_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    department VARCHAR(50),
    salary DECIMAL(10, 2),
    joining_date DATE
);
```

The primary key identifies a row uniquely. `AUTO_INCREMENT` generates an ID when one is not supplied. `NOT NULL` requires a value, while `UNIQUE` disallows duplicate non-`NULL` values.

Inspect the database and table:

```sql
SHOW TABLES;
DESCRIBE employees;
```

| Column | Type | Constraint |
|---|---|---|
| `emp_id` | `INT` | Primary key, auto-increment |
| `emp_name` | `VARCHAR(100)` | Required |
| `email` | `VARCHAR(100)` | Unique |
| `department` | `VARCHAR(50)` | Optional |
| `salary` | `DECIMAL(10,2)` | Optional |
| `joining_date` | `DATE` | Optional |

#### Change a table with `ALTER`

```sql
ALTER TABLE employees ADD phone VARCHAR(15);

ALTER TABLE employees
    ADD city VARCHAR(50),
    ADD age INT;

ALTER TABLE employees MODIFY salary DECIMAL(12, 2);
ALTER TABLE employees RENAME COLUMN phone TO mobile;
ALTER TABLE employees DROP COLUMN age;
ALTER TABLE employees ALTER COLUMN city SET DEFAULT 'Mumbai';
```

`ALTER` syntax can vary by database and server version. Confirm the resulting structure with `DESCRIBE employees;`.

#### Rename, empty, or remove a table

```sql
RENAME TABLE employees TO employee_details;
RENAME TABLE employee_details TO employees;
```

`TRUNCATE` removes all rows but keeps the table definition:

```sql
TRUNCATE TABLE employees;
```

It does not accept a `WHERE` condition, normally resets the auto-increment counter, and in MySQL is not a normal transaction that can be undone with `ROLLBACK`.

`DROP` removes the object itself, including its data and definition:

```sql
DROP TABLE employees;
-- DROP DATABASE company_db;
```

The database drop is intentionally commented out. Do not run destructive examples against data you need.

### 2.2 Insert rows (DML)

Name the columns explicitly so the insert remains understandable if the table changes:

```sql
INSERT INTO employees
    (emp_name, email, department, salary, joining_date)
VALUES
    ('Rahul', 'rahul@example.com', 'IT', 50000.00, '2026-01-10');
```

Insert several employees in one statement:

```sql
INSERT INTO employees
    (emp_name, email, department, salary, joining_date)
VALUES
    ('Priya', 'priya@example.com', 'HR', 45000.00, '2026-02-15'),
    ('Amit', 'amit@example.com', 'IT', 65000.00, '2026-03-20'),
    ('Neha', 'neha@example.com', 'Finance', 55000.00, '2026-04-10'),
    ('Rohit', 'rohit@example.com', 'IT', 75000.00, '2026-05-12');
```

The exact generated IDs depend on the state of the table; do not assume they will always begin at 1.

### 2.3 Read rows (DQL)

Start with all columns, then select only what you need:

```sql
SELECT * FROM employees;

SELECT emp_id, emp_name, department, salary
FROM employees
WHERE department = 'IT'
ORDER BY salary DESC
LIMIT 10;

SELECT department, COUNT(*) AS employee_count, AVG(salary) AS average_salary
FROM employees
GROUP BY department;
```

`WHERE` filters rows, `ORDER BY` sorts them, `LIMIT` caps the number returned, and aggregate functions such as `COUNT` and `AVG` summarize groups of rows.

### 2.4 Update rows (DML)

Use a key or a carefully checked condition:

```sql
UPDATE employees
SET salary = 60000.00
WHERE emp_id = 1;

UPDATE employees
SET salary = 70000.00,
    department = 'Engineering'
WHERE emp_id = 3;

UPDATE employees
SET salary = salary * 1.10
WHERE department = 'IT';
```

**Important:** An `UPDATE` without `WHERE` affects every row. Before a broad change, run the matching `SELECT` first. Workbench's safe-update mode may also block updates without a key-based condition.

```sql
-- Preview first:
SELECT emp_id, emp_name, salary FROM employees WHERE department = 'IT';

-- Only run after verifying the selected rows:
UPDATE employees SET salary = salary + 5000 WHERE department = 'IT';
```

### 2.5 Delete rows (DML)

```sql
DELETE FROM employees WHERE emp_id = 2;
DELETE FROM employees WHERE salary < 40000;
```

To delete all rows while retaining the table definition:

```sql
DELETE FROM employees;
```

Unlike `TRUNCATE`, `DELETE` supports a `WHERE` condition and is generally a row-by-row operation. Always check the target rows before deleting them:

```sql
SELECT * FROM employees WHERE salary < 40000;
```

### 2.6 Permissions and transactions (DCL / TCL)

The earlier `GRANT` statement gave the lab account access to one database. Permissions should be limited to what an account needs. An administrator can remove a grant with `REVOKE`.

For a set of related data changes, a transaction can make the changes atomic:

```sql
START TRANSACTION;
UPDATE employees SET salary = salary + 1000 WHERE emp_id = 1;
-- Check any other required changes before committing.
COMMIT;
-- Use ROLLBACK instead of COMMIT to abandon uncommitted changes.
```

Transaction behavior depends on the storage engine and statement. MySQL DDL, including operations such as `TRUNCATE`, may implicitly commit; do not assume every schema change can be rolled back.

---

## 3. Database normalization: 1NF, 2NF, and 3NF

Normalization organizes data into related tables so facts are stored in appropriate places. It helps reduce repeated data and insertion, update, and deletion anomalies. Normalization is guided by the actual business rules and functional dependencies; splitting tables without understanding those rules can produce a poor design.

| Form | Practical rule |
|---|---|
| 1NF | Each row is identifiable, and each column stores one atomic value rather than a list or repeating group |
| 2NF | In 1NF, with each non-key attribute dependent on the whole candidate key—not only part of a composite key |
| 3NF | In 2NF, with non-key attributes not depending transitively on a candidate key through another non-key attribute |
| BCNF | Every determinant in a functional dependency is a superkey |

### 3.1 2NF: remove partial dependency

Suppose `student_courses` has a composite key `(student_id, course_id)` and stores `student_name`, `course_name`, and `marks`:

| student_id | course_id | student_name | course_name | marks |
|---|---|---|---|---:|
| 101 | C01 | Rahul | Java | 85 |
| 101 | C02 | Rahul | Python | 90 |
| 102 | C01 | Amit | Java | 75 |
| 103 | C02 | Priya | Python | 95 |

The dependencies are:

- `student_name` depends on `student_id` alone.
- `course_name` depends on `course_id` alone.
- `marks` depends on the student-course pair.

The first two are partial dependencies: the attributes do not need the whole composite key. A name or course-name change can therefore require many row updates.

Split the facts into three tables:

```sql
CREATE TABLE students (
    student_id INT PRIMARY KEY,
    student_name VARCHAR(100) NOT NULL
);

CREATE TABLE courses (
    course_id VARCHAR(10) PRIMARY KEY,
    course_name VARCHAR(100) NOT NULL
);

CREATE TABLE enrollments (
    student_id INT NOT NULL,
    course_id VARCHAR(10) NOT NULL,
    marks INT NOT NULL,
    PRIMARY KEY (student_id, course_id),
    FOREIGN KEY (student_id) REFERENCES students(student_id),
    FOREIGN KEY (course_id) REFERENCES courses(course_id)
);
```

Now student facts live with the student, course facts live with the course, and the relationship-specific mark lives with the enrollment. Reconstruct the information with joins:

```sql
SELECT s.student_id, s.student_name, c.course_name, e.marks
FROM enrollments AS e
JOIN students AS s ON s.student_id = e.student_id
JOIN courses AS c ON c.course_id = e.course_id;
```

### 3.2 3NF: remove transitive dependency

Consider an employee table with `emp_id`, `emp_name`, `dept_id`, `dept_name`, and `dept_location`. Assume each department ID determines one department name and location:

```text
emp_id -> dept_id -> dept_name
emp_id -> dept_id -> dept_location
```

The department name and location depend on `dept_id`, not directly on the employee. Keeping them in every employee row repeats facts and can cause inconsistencies. A single-column employee key has no partial dependency, so this example can be in 2NF while still violating 3NF.

Separate the department facts:

```sql
CREATE TABLE departments (
    dept_id VARCHAR(10) PRIMARY KEY,
    dept_name VARCHAR(100) NOT NULL,
    dept_location VARCHAR(100) NOT NULL
);

CREATE TABLE employees (
    emp_id INT PRIMARY KEY,
    emp_name VARCHAR(100) NOT NULL,
    dept_id VARCHAR(10) NOT NULL,
    FOREIGN KEY (dept_id) REFERENCES departments(dept_id)
);
```

Change a department location once:

```sql
UPDATE departments
SET dept_location = 'Hyderabad'
WHERE dept_id = 'D01';
```

Retrieve employee and department information with a join:

```sql
SELECT e.emp_id, e.emp_name, d.dept_name, d.dept_location
FROM employees AS e
JOIN departments AS d ON d.dept_id = e.dept_id;
```

### 3.3 2NF compared with 3NF

| Question | 2NF | 3NF |
|---|---|---|
| What does it address? | Partial dependency on part of a candidate key | Transitive dependency through a non-key attribute |
| What key shape is involved in the typical example? | A composite key is needed for a partial-dependency violation | A composite key is not required |
| Example | `(student_id, course_id) -> student_name`, where the name depends only on `student_id` | `emp_id -> dept_id -> dept_name` |
| Typical fix | Move attributes that depend on one part of the key to their own table | Move facts about the intermediate determinant to a related table |

**Quick distinction:** Partial dependency means “only part of the key determines this value.” Transitive dependency means “the key determines another non-key value, which determines this value.”

---

## 4. Connect FastAPI to MySQL with SQLAlchemy

SQLAlchemy maps Python classes to relational tables and provides a query API. FastAPI handles HTTP requests and dependency injection. A layered structure keeps HTTP details, business rules, and persistence code from becoming one large route function.

The example below uses SQLAlchemy 2.x, PyMySQL, Pydantic 2, and a MySQL database called `employeecrud`.

### 4.1 Create the database and application account

From an administrative MySQL connection:

```sql
CREATE DATABASE employeecrud
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

CREATE USER 'employee_app'@'localhost'
    IDENTIFIED BY 'replace-with-a-unique-local-password';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
    ON employeecrud.* TO 'employee_app'@'localhost';
```

Use an account scoped to this database rather than the root account. If the application will never manage schema changes, you can separate migration privileges from runtime privileges and give the runtime account fewer permissions.

### 4.2 Create the project and install dependencies

```text
employeecrud/
├── .env
├── .gitignore
├── requirements.txt
└── app/
    ├── __init__.py
    ├── database.py
    ├── init_db.py
    ├── main.py
    ├── model.py
    ├── repository.py
    ├── routes.py
    ├── schema.py
    └── service.py
```

Create and activate a virtual environment:

```bash
cd employeecrud
python3 -m venv .venv
source .venv/bin/activate
```

On Windows PowerShell, activate with `.venv\Scripts\Activate.ps1`.

Create `requirements.txt`:

```text
fastapi>=0.115,<1
pydantic>=2.9,<3
uvicorn[standard]>=0.30,<1
SQLAlchemy>=2.0,<3
PyMySQL>=1.1,<2
python-dotenv>=1,<2
```

Install the requirements:

```bash
python -m pip install -r requirements.txt
```

For tests, add a separate `requirements-dev.txt`:

```text
-r requirements.txt
httpx>=0.27,<1
pytest>=8,<10
```

### 4.3 Configure credentials outside the code

In the project-root `.env` file, keep the connection details as separate values:

```dotenv
DB_USER=employee_app
DB_PASSWORD=replace-with-a-unique-local-password
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=employeecrud
```

Add `.env`, `.venv/`, `__pycache__/`, and generated database files to `.gitignore`. Do not commit credentials. The connection uses the `mysql+pymysql` SQLAlchemy dialect, MySQL on port `3306`, and the `utf8mb4` character set. SQLAlchemy's `URL.create()` assembles the connection safely, including passwords containing URL-reserved characters.

### 4.4 Define the database engine and session dependency

`app/database.py`:

```python
import os
from functools import lru_cache
from pathlib import Path
from typing import Iterator

from dotenv import dotenv_values
from sqlalchemy import URL, create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session


class Base(DeclarativeBase):
    pass


ENV_FILE = Path(__file__).resolve().parent.parent / ".env"


def get_database_url() -> URL:
    file_values = dotenv_values(ENV_FILE)

    def setting(name: str) -> str | None:
        return os.environ.get(name) or file_values.get(name)

    username = setting("DB_USER")
    password = setting("DB_PASSWORD")
    host = setting("DB_HOST")
    port = setting("DB_PORT")
    database = setting("DB_NAME")
    if not username or not password or not host or not port or not database:
        raise RuntimeError("Set DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, and DB_NAME")

    return URL.create(
        "mysql+pymysql",
        username=username,
        password=password,
        host=host,
        port=int(port),
        database=database,
        query={"charset": "utf8mb4"},
    )


@lru_cache
def get_engine() -> Engine:
    return create_engine(get_database_url(), pool_pre_ping=True)


def get_session() -> Iterator[Session]:
    with Session(get_engine()) as session:
        yield session
```

`pool_pre_ping=True` checks that a pooled connection is still usable before handing it to the application. The session dependency opens and closes one SQLAlchemy session for each request that uses it.

### 4.5 Define the SQLAlchemy model

`app/model.py`:

```python
from decimal import Decimal

from sqlalchemy import Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Employee(Base):
    __tablename__ = "employees"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    salary: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    department: Mapped[str] = mapped_column(String(100), nullable=False)
```

`Numeric(12, 2)` stores decimal money-like values more predictably than a binary floating-point type. The Python annotation is `Decimal` to match.

### 4.6 Define input and output schemas

`app/schema.py`:

```python
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints


EmployeeText = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=100),
]
Salary = Annotated[
    Decimal,
    Field(ge=0, max_digits=12, decimal_places=2, allow_inf_nan=False),
]


class EmployeeInput(BaseModel):
    name: EmployeeText
    salary: Salary
    department: EmployeeText


class EmployeeOutput(EmployeeInput):
    model_config = ConfigDict(from_attributes=True)

    id: int
```

The input schema validates incoming data. The output schema additionally includes the database-generated ID and can read attributes from a SQLAlchemy model.

### 4.7 Add the repository and service layers

`app/repository.py`:

```python
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.model import Employee
from app.schema import EmployeeInput


class EmployeeRepository:
    def __init__(self, session: Session):
        self.session = session

    def list(self) -> list[Employee]:
        statement = select(Employee).order_by(Employee.id)
        return list(self.session.scalars(statement))

    def get(self, employee_id: int) -> Employee | None:
        return self.session.get(Employee, employee_id)

    def create(self, data: EmployeeInput) -> Employee:
        employee = Employee(**data.model_dump())
        self.session.add(employee)
        self.session.commit()
        self.session.refresh(employee)
        return employee

    def update(self, employee: Employee, data: EmployeeInput) -> Employee:
        employee.name = data.name
        employee.salary = data.salary
        employee.department = data.department
        self.session.commit()
        self.session.refresh(employee)
        return employee

    def delete(self, employee: Employee) -> None:
        self.session.delete(employee)
        self.session.commit()
```

`app/service.py`:

```python
from app.model import Employee
from app.repository import EmployeeRepository
from app.schema import EmployeeInput


class EmployeeNotFound(Exception):
    pass


class EmployeeService:
    def __init__(self, repository: EmployeeRepository):
        self.repository = repository

    def list_employees(self) -> list[Employee]:
        return self.repository.list()

    def get_employee(self, employee_id: int) -> Employee:
        employee = self.repository.get(employee_id)
        if employee is None:
            raise EmployeeNotFound(employee_id)
        return employee

    def create_employee(self, data: EmployeeInput) -> Employee:
        return self.repository.create(data)

    def update_employee(self, employee_id: int, data: EmployeeInput) -> Employee:
        return self.repository.update(self.get_employee(employee_id), data)

    def delete_employee(self, employee_id: int) -> None:
        self.repository.delete(self.get_employee(employee_id))
```

The repository owns database operations. The service owns application-level behavior and translates a missing row into a domain exception. The router will translate that exception into an HTTP 404.

### 4.8 Expose CRUD routes

`app/routes.py`:

```python
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.database import get_session
from app.repository import EmployeeRepository
from app.schema import EmployeeInput, EmployeeOutput
from app.service import EmployeeNotFound, EmployeeService

router = APIRouter(prefix="/employees", tags=["employees"])


def get_employee_service(
    session: Annotated[Session, Depends(get_session)],
) -> EmployeeService:
    return EmployeeService(EmployeeRepository(session))


Service = Annotated[EmployeeService, Depends(get_employee_service)]


@router.post("", response_model=EmployeeOutput, status_code=status.HTTP_201_CREATED)
def create_employee(data: EmployeeInput, service: Service) -> EmployeeOutput:
    return EmployeeOutput.model_validate(service.create_employee(data))


@router.get("", response_model=list[EmployeeOutput])
def list_employees(service: Service) -> list[EmployeeOutput]:
    return [
        EmployeeOutput.model_validate(employee)
        for employee in service.list_employees()
    ]


@router.get("/{employee_id}", response_model=EmployeeOutput)
def get_employee(employee_id: int, service: Service) -> EmployeeOutput:
    try:
        return EmployeeOutput.model_validate(service.get_employee(employee_id))
    except EmployeeNotFound:
        raise HTTPException(status_code=404, detail="Employee not found") from None


@router.put("/{employee_id}", response_model=EmployeeOutput)
def update_employee(
    employee_id: int,
    data: EmployeeInput,
    service: Service,
) -> EmployeeOutput:
    try:
        employee = service.update_employee(employee_id, data)
        return EmployeeOutput.model_validate(employee)
    except EmployeeNotFound:
        raise HTTPException(status_code=404, detail="Employee not found") from None


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: int, service: Service) -> Response:
    try:
        service.delete_employee(employee_id)
    except EmployeeNotFound:
        raise HTTPException(status_code=404, detail="Employee not found") from None
    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

`app/main.py`:

```python
from fastapi import FastAPI

from app.routes import router

app = FastAPI(title="Employee CRUD API")
app.include_router(router)
```

### 4.9 Create the initial table and run the API

For a small first exercise, create the initial table from the model. `app/init_db.py`:

```python
from app.database import Base, get_engine
from app import model  # Import registers Employee with Base.metadata.


def main() -> None:
    Base.metadata.create_all(get_engine())


if __name__ == "__main__":
    main()
```

From the project root:

```bash
python -m app.init_db
python -m uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs` to try the endpoints. `create_all()` creates missing tables, but it does not migrate an existing table when a model changes. Use Alembic for ongoing schema changes (next section).

---

## 5. Manage schema changes with Alembic

Alembic is SQLAlchemy's migration tool. A migration is a versioned script describing how to move the database schema forward (`upgrade`) and, where possible, backward (`downgrade`). It complements SQLAlchemy: SQLAlchemy maps data and performs queries; Alembic tracks and applies schema revisions.

### 5.1 Why migrations matter

Suppose an existing `employees` table has `id`, `name`, and `salary`, and a new release adds `department`. Editing the Python model does not update the existing database by itself. A migration can add the column while preserving existing rows:

```sql
ALTER TABLE employees ADD department VARCHAR(100);
```

Without a migration history, developers and environments can drift: a local database may have a column that staging or production does not.

### 5.2 Initialize Alembic for the FastAPI project

Install Alembic into the active virtual environment:

```bash
python -m pip install alembic
```

Add it to the project's dependency file, for example:

```text
alembic>=1.13,<2
```

Then initialize it from the project root:

```bash
alembic init alembic
```

This creates `alembic.ini` and an `alembic/` directory containing `env.py`, a migration template, and a `versions/` directory.

### 5.3 Connect Alembic to the model metadata

Alembic's autogeneration compares the live schema with SQLAlchemy metadata. In `alembic/env.py`, import the same `Base` and make sure the model module is imported:

```python
from app.database import Base, get_database_url
from app import model  # noqa: F401

database_url = get_database_url().render_as_string(hide_password=False)
config.set_main_option("sqlalchemy.url", database_url.replace("%", "%%"))
target_metadata = Base.metadata
```

Place this after Alembic's `config = context.config` initialization. Doubling `%` avoids `ConfigParser` interpolation problems. Keep the generated online/offline migration functions from the Alembic template. For a local-only exercise, a URL may instead be placed in `alembic.ini`, but do not commit real credentials there.

### 5.4 Generate and apply the first migration

If the database already contains the tables created by `create_all()`, do not blindly create a second initial migration that duplicates them. For a clean database, use this sequence:

1. Define the model(s).
2. Confirm `target_metadata` includes all imported models.
3. Generate a revision:

   ```bash
   alembic revision --autogenerate -m "create employee table"
   ```

4. **Review the generated migration.** Autogeneration is a proposal, not a guarantee. Check column types, nullability, constraints, indexes, data preservation, and both `upgrade()` and `downgrade()`.
5. Apply the migration:

   ```bash
   alembic upgrade head
   ```

6. Verify in MySQL:

   ```sql
   USE employeecrud;
   SHOW TABLES;
   DESCRIBE employees;
   ```

Alembic also creates an `alembic_version` table to record the revision currently applied to that database.

### 5.5 Add a column in a later revision

Add the field to the SQLAlchemy model first, for example:

```python
department: Mapped[str | None] = mapped_column(String(100), nullable=True)
```

Then generate, inspect, and apply the migration:

```bash
alembic revision --autogenerate -m "add department column"
alembic upgrade head
```

An autogenerated operation may look like:

```python
def upgrade() -> None:
    op.add_column(
        "employees",
        sa.Column("department", sa.String(length=100), nullable=True),
    )


def downgrade() -> None:
    op.drop_column("employees", "department")
```

If the application requires the new column to be non-null but old rows already exist, plan a safe backfill/default before enforcing `NOT NULL`. A downgrade that drops a populated column permanently discards its values; review destructive downgrade operations just as carefully as upgrades.

### 5.6 Useful Alembic commands

| Command | Purpose |
|---|---|
| `alembic init alembic` | Initialize migration configuration |
| `alembic revision -m "message"` | Create an empty revision |
| `alembic revision --autogenerate -m "message"` | Propose a revision from model/schema differences |
| `alembic upgrade head` | Upgrade to the latest revision |
| `alembic upgrade +1` | Upgrade by one revision |
| `alembic downgrade -1` | Downgrade by one revision |
| `alembic downgrade base` | Downgrade all the way to the base revision; potentially destructive |
| `alembic current` | Show the database's current revision |
| `alembic history` | Show revision history |
| `alembic history --verbose` | Show detailed revision history |
| `alembic heads` | Show the latest revision head(s) |

Migration revision IDs are unique identifiers, similar in spirit to Git commit IDs. Git versions application source; Alembic versions database schema. They solve related but different problems.

### 5.7 `create_all()` versus Alembic

| Capability | `Base.metadata.create_all()` | Alembic |
|---|---|---|
| Create missing tables | Yes | Yes, through a migration |
| Update existing tables to match changed models | No | Yes, through reviewed migrations |
| Record schema revision history | No | Yes |
| Apply/reverse a sequence of schema changes | No | Yes, using revisions |
| Best fit | Disposable prototype or first-time demo setup | Shared, evolving, or deployed applications |

Other ecosystems have their own migration tools: Django Migrations, Flyway or Liquibase for Java, EF Core Migrations for .NET, and Prisma Migrate or Knex for Node.js.

---

## 6. Design an API with OpenAPI first

### 6.1 What “OpenAPI-first” means

In a code-first workflow, developers write routes and models first; FastAPI then generates an OpenAPI document from them. In an OpenAPI-first (design-first or contract-first) workflow, the team agrees on the API contract first and implements code that conforms to it.

An OpenAPI contract can specify:

- Paths, HTTP methods, parameters, and request bodies
- Request and response schemas
- Required fields, data types, and validation rules
- Status codes and error responses
- Authentication requirements and API tags

The contract becomes a shared reference for backend, frontend, and testing work. A frontend team can build against a mock before the backend is finished.

| Area | Code-first | OpenAPI-first |
|---|---|---|
| Starting point | Application code | YAML or JSON contract |
| Design timing | During implementation | Before implementation |
| Documentation | Generated from code | Written and reviewed as a contract |
| Parallel frontend work | Often waits on backend behavior | Can use a mock based on the contract |
| Contract checks | Added separately | Central to the workflow |

FastAPI naturally supports code-first, but it can also host an implementation generated from an OpenAPI design.

### 6.2 Define the employee API contract

A complete employee management API might agree on these operations:

| Method | Path | Purpose | Typical success status |
|---|---|---|---:|
| `GET` | `/employees` | List employees | 200 |
| `POST` | `/employees` | Create an employee | 201 |
| `GET` | `/employees/{employee_id}` | Get one employee | 200 |
| `PUT` | `/employees/{employee_id}` | Replace/update an employee | 200 |
| `DELETE` | `/employees/{employee_id}` | Delete an employee | 204 |

The contract should also define not-found and validation-error responses. Agree on these details before separate teams build against the API.

### 6.3 Hands-on: generate a FastAPI server from OpenAPI

The first lab slice below intentionally defines list and create. The table above describes a possible full API; `GET` by ID, `PUT`, and `DELETE` are not generated unless you add those paths to the YAML.

Create a project:

```bash
mkdir employee-openapi-first
cd employee-openapi-first
```

Create `openapi.yaml`:

```yaml
openapi: 3.0.3
info:
  title: Employee Management API
  version: 1.0.0

paths:
  /employees:
    get:
      tags: [Employee]
      summary: Get all employees
      operationId: getEmployees
      responses:
        "200":
          description: List of employees
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: "#/components/schemas/Employee"
    post:
      tags: [Employee]
      summary: Create an employee
      operationId: createEmployee
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: "#/components/schemas/EmployeeCreate"
      responses:
        "201":
          description: Employee created
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Employee"

components:
  schemas:
    EmployeeCreate:
      type: object
      required: [name, department, salary]
      properties:
        name:
          type: string
          minLength: 1
        department:
          type: string
        salary:
          type: number
          format: double
          minimum: 0
    Employee:
      type: object
      required: [id, name, department, salary]
      properties:
        id:
          type: integer
        name:
          type: string
        department:
          type: string
        salary:
          type: number
          format: double
```

Key OpenAPI fields:

| Field | Role |
|---|---|
| `paths` | Defines route paths and HTTP methods |
| `operationId` | Gives an operation a stable, generator-friendly name |
| `components.schemas` | Defines reusable request and response models |
| `requestBody` | Defines the body accepted by an operation |
| `responses` | Documents response codes and response bodies |
| `required` | Marks required object fields |
| `minimum` / `minLength` | Declares validation constraints |
| `tags` | Groups operations in generated documentation |

### 6.4 Generate code with Docker

Check Docker is installed and the daemon is running:

```bash
docker --version
docker ps
```

From the directory containing `openapi.yaml`, generate the server:

```bash
docker run --rm \
  -v "$PWD:/local" \
  openapitools/openapi-generator-cli generate \
  -i /local/openapi.yaml \
  -g python-fastapi \
  -o /local/generated-server
```

In PowerShell, the equivalent is:

```powershell
docker run --rm -v "${PWD}:/local" openapitools/openapi-generator-cli generate -i /local/openapi.yaml -g python-fastapi -o /local/generated-server
```

`--rm` removes the temporary container when generation finishes. The volume mount makes the specification available at `/local` and writes generated files back to `generated-server/`. `-i` selects the input specification, `-g` selects the FastAPI generator, and `-o` selects the output directory.

Generated structure varies by generator version, but commonly includes a `requirements.txt`, a `src/openapi_server/` package, generated models, API/base classes, and tests. Do not edit generated files casually: regenerating can overwrite changes.

The generated project will represent the contract in generated model classes and route/controller code. For example, `EmployeeCreate` should require `name`, `department`, and `salary`, and validation should enforce the declared constraints. Exact Python code and signatures depend on the generator version.

### 6.5 Implement and connect the business logic

The generator normally creates API interfaces, route wiring, and model classes; application-specific behavior still needs to be implemented. An in-memory implementation can be useful for the first demonstration:

```python
employees = [
    Employee(id=101, name="Rahul", department="IT", salary=50000),
    Employee(id=102, name="Priya", department="HR", salary=60000),
]


class EmployeeApiImpl(BaseEmployeeApi):
    async def get_employees(self) -> list[Employee]:
        return employees

    async def create_employee(
        self,
        employee_create: EmployeeCreate,
    ) -> Employee:
        new_employee = Employee(
            id=len(employees) + 101,
            name=employee_create.name,
            department=employee_create.department,
            salary=employee_create.salary,
        )
        employees.append(new_employee)
        return new_employee
```

Treat this as a conceptual example, not a drop-in file: inspect the generated base class and application wiring to confirm the actual imports, method signatures, implementation registration, and route dispatch mechanism. A generated interface is not necessarily connected to a subclass automatically. This in-memory list also resets when the process restarts and is not appropriate for persistent data or multi-worker production use.

### 6.6 Install and run the generated app

```bash
cd generated-server
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn openapi_server.main:app --app-dir src --reload --port 8000
```

Open `http://127.0.0.1:8000/docs` to inspect the generated API. Before calling the lab complete:

1. Confirm the service starts without import errors.
2. Check that the generated routes match the contract.
3. Test valid and invalid request bodies.
4. Confirm status codes and response shapes.
5. Verify the generated routes invoke your implementation.
6. Add the remaining CRUD paths to the contract before expecting them in the generated app.

---

## 7. Install and inspect MongoDB

MongoDB stores documents in collections instead of rows in relational tables. This section installs MongoDB Community Server 8.0 on Ubuntu 24.04 (`noble`), matching the workshop notes. For another Ubuntu release or MongoDB version, follow the current [official MongoDB installation instructions](https://www.mongodb.com/docs/manual/administration/install-on-linux/).

### 7.1 Add MongoDB's signing key and repository

The repository entry references a signing key, so install the key before adding the repository:

```bash
sudo apt-get install -y curl gnupg
sudo install -d -m 0755 /usr/share/keyrings
curl -fsSL https://www.mongodb.org/static/pgp/server-8.0.asc \
  | sudo gpg --dearmor --yes -o /usr/share/keyrings/mongodb-server-8.0.gpg
```

For Ubuntu 24.04 on `amd64` or `arm64`:

```bash
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-8.0.gpg ] https://repo.mongodb.org/apt/ubuntu noble/mongodb-org/8.0 multiverse" \
  | sudo tee /etc/apt/sources.list.d/mongodb-org-8.0.list
```

Check your architecture and use the repository instructions that match it:

```bash
dpkg --print-architecture
```

Do not use the `noble` repository line on a different Ubuntu release.

### 7.2 Install, start, and verify MongoDB

```bash
sudo apt update
sudo apt install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
sudo systemctl status mongod
```

Look for `Active: active (running)` and press `q` to exit. Check the version and open the MongoDB shell:

```bash
mongod --version
mongosh
```

At the `mongosh` prompt, list databases:

```javascript
show dbs
```

MongoDB creates a database and collection when data is first written; simply connecting does not create an empty `employee_db`. Create a small lab document:

```javascript
use employee_db
db.employees.insertOne({
  name: "Rahul",
  department: "IT",
  salary: 50000
})
show collections
db.employees.find()
```

### 7.3 Optional: use MongoDB Compass

Download MongoDB Compass from the [official Compass download page](https://www.mongodb.com/try/download/compass). Choose the current stable Ubuntu `.deb` package and the architecture shown by `dpkg --print-architecture`.

Install the exact downloaded file:

```bash
cd ~/Downloads
sudo apt install ./mongodb-compass_<version>_amd64.deb
```

Use the actual package filename and architecture. Launch Compass:

```bash
mongodb-compass
```

For a default local development installation without authentication, connect to:

```text
mongodb://localhost:27017
```

Then open `employee_db` and the `employees` collection created in the shell exercise.

| Connection detail | Local default |
|---|---|
| Host | `localhost` |
| Port | `27017` |
| Username/password | Not required unless authentication is configured |
| Database | `employee_db` (created after the first write) |
| CLI | `mongosh` |
| GUI | MongoDB Compass |

An unauthenticated localhost instance is suitable only for a local learning environment. Configure authentication and network access controls before exposing a MongoDB server to other machines.

---

## Quick cheat sheet

### MySQL service and client

```bash
sudo systemctl start mysql
sudo systemctl status mysql
mysql -u sql_lab -p company_db
```

### SQL

```sql
CREATE DATABASE company_db;
USE company_db;
CREATE TABLE employees (...);
SHOW TABLES;
DESCRIBE employees;
INSERT INTO employees (...) VALUES (...);
SELECT * FROM employees WHERE ... ORDER BY ... LIMIT ...;
UPDATE employees SET ... WHERE ...;
DELETE FROM employees WHERE ...;
```

**Remember:** Preview a `WHERE` condition with `SELECT` before using it in `UPDATE` or `DELETE`.

### Normalization

```text
1NF: atomic values
2NF: no partial dependency on part of a composite key
3NF: no transitive dependency through a non-key attribute
```

### FastAPI + SQLAlchemy

```bash
python -m app.init_db
python -m uvicorn app.main:app --reload
```

```text
Router -> Service -> Repository -> SQLAlchemy Session -> MySQL
```

### Alembic

```bash
alembic revision --autogenerate -m "describe change"
alembic upgrade head
alembic current
alembic history
alembic downgrade -1
```

Always inspect autogenerated migrations before applying them.

### OpenAPI-first

```text
Write and review openapi.yaml
-> generate server code
-> implement and wire business logic
-> run the service
-> test behavior against the contract
```

### MongoDB

```bash
sudo systemctl status mongod
mongosh
```

```javascript
use employee_db
db.employees.insertOne({ name: "Rahul", department: "IT", salary: 50000 })
db.employees.find()
```

## Suggested practice checklist

- [ ] Start MySQL and connect with a non-root account.
- [ ] Create the employee table and verify its structure.
- [ ] Insert multiple rows, query with filters, and sort results.
- [ ] Preview a condition before applying an update or delete.
- [ ] Explain which dependencies violate 2NF and 3NF in the examples.
- [ ] Run the FastAPI CRUD API and inspect `/docs`.
- [ ] Keep credentials in `.env`, not in Python source or Git.
- [ ] Generate, review, apply, and inspect an Alembic migration.
- [ ] Compare the OpenAPI contract with the generated routes and test behavior.
- [ ] Start MongoDB, write a document, and inspect it with `mongosh` or Compass.

## Further reading

- [MySQL documentation](https://dev.mysql.com/doc/)
- [SQLAlchemy documentation](https://docs.sqlalchemy.org/)
- [Alembic documentation](https://alembic.sqlalchemy.org/)
- [FastAPI documentation](https://fastapi.tiangolo.com/)
- [OpenAPI Specification](https://spec.openapis.org/oas/latest.html)
- [MongoDB documentation](https://www.mongodb.com/docs/)
