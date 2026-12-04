# Employee Service Architecture Learning Project

## Overview

This repository contains beginner-friendly Python examples for learning application architecture and design:

1. **`employee_app/`** is a complete REST API that uses FastAPI, SQLAlchemy, SQLite, Pydantic, and a layered architecture.
2. **`SOA_Employee_Management/`** is a service-oriented architecture exercise that splits employee registration, department lookup, payroll calculation, and notifications among four independent FastAPI services.
3. **`Microservice_Architecture/`** demonstrates an API gateway routing to employee, department, and payroll microservices, with payroll fetching employee data over HTTP.
4. **`SOLID_Order_Management/`** compares a problematic e-commerce checkout design with a small SOLID-oriented redesign.
5. **`Singleton_Design_Pattern/`** compares ordinary object creation with a process-local singleton and exposes it through FastAPI.
6. **`Factory_Design_Pattern/`** selects a simulated employee repository through a simple factory.
7. **`MVC_Design_Pattern/`** organizes a FastAPI employee example into a model, view, and controller.
8. **`FastAPI_Trace_Logging/`** demonstrates logging and request-local trace IDs across application layers.
9. **`MongoDB_Learning/`** introduces MongoDB documents, CRUD, queries, updates, embedded data, and aggregation.
10. **`Django_Examples/`** introduces Django's MVT architecture, project and application structure, and function-based view URL routing.
11. **`react-demo/`** is a Vite-powered React learning project covering components, JSX, props, state, events, effects, forms, lists, and API/routing patterns.
12. **`TDD_BDD_Learning/`** demonstrates test-driven development with a calculator and behavior-driven development with bank withdrawal scenarios.

The examples reinforce concepts that may be introduced in a day's learning material: API design, request validation, database operations, dependency injection, exceptions, inter-service HTTP requests, and separation of responsibilities. They are learning projects rather than production-ready systems.

Read the README inside the project you want to study:

- [DATABASE_AND_API_LEARNING_GUIDE.md](DATABASE_AND_API_LEARNING_GUIDE.md) for a step-by-step SQL, normalization, MySQL, SQLAlchemy, Alembic, OpenAPI-first, and MongoDB learning guide
- [employee_app/README.md](employee_app/README.md) for the layered, database-backed API
- [SOA_Employee_Management/README.md](SOA_Employee_Management/README.md) for the service-oriented architecture exercise
- [Microservice_Architecture/README.md](Microservice_Architecture/README.md) for the gateway and microservices example
- [SOLID_Order_Management/README.md](SOLID_Order_Management/README.md) for the e-commerce SOLID workshop
- [Singleton_Design_Pattern/README.md](Singleton_Design_Pattern/README.md) for the singleton examples
- [Factory_Design_Pattern/README.md](Factory_Design_Pattern/README.md) for the simple factory examples
- [MVC_Design_Pattern/README.md](MVC_Design_Pattern/README.md) for the MVC employee application
- [FastAPI_Trace_Logging/README.md](FastAPI_Trace_Logging/README.md) for the logging and trace ID workshop
- [MongoDB_Learning/README.md](MongoDB_Learning/README.md) for a hands-on MongoDB and `mongosh` learning lab
- [Django_Examples/README.md](Django_Examples/README.md) for the Django project, application, MVT, and URL-routing introduction
- [react-demo/README.md](react-demo/README.md) for a step-by-step React and JavaScript fundamentals study guide
- [TDD_BDD_Learning/README.md](TDD_BDD_Learning/README.md) for executable pytest and Behave examples and a testing strategy for the existing applications

## Learning Objectives

After studying the examples, a learner should be able to:

- Explain the difference between a single application and several communicating services.
- Start and use FastAPI applications and interactive OpenAPI documentation.
- Validate incoming request data before it reaches application logic.
- Separate HTTP routing, business rules, database models, and database access.
- Perform SQLite CRUD operations with SQLAlchemy.
- Call one HTTP service from another with the `requests` library.
- Return appropriate HTTP success and error responses.
- Identify the persistence, security, and reliability limitations in a learning implementation.
- Evaluate a checkout design against SOLID and replace tightly coupled responsibilities with focused collaborators.
- Explain the scope and limitations of a process-local singleton.
- Use a simple factory and constructor injection to select an implementation.
- Trace a request through a controller, model, and view.
- Correlate request logs across application layers using a trace ID.
- Explain MongoDB's document model and practice CRUD, query operators, updates, and aggregation with `mongosh`.
- Build React interfaces from reusable components and explain how JSX, props, state, events, and effects work together.
- Render data-driven lists and controlled forms, fetch REST API data, and understand client-side routing.
- Practice the red, green, refactor cycle and express business behavior using Gherkin scenarios.

## Topics Covered

### REST APIs

The examples demonstrate REST-style endpoints for creating, reading, updating, and deleting employees. FastAPI turns Python functions into HTTP endpoints and exposes interactive Swagger documentation.

### FastAPI and request handling

FastAPI reads values from the URL and JSON request body, converts them to Python types, and builds JSON responses. Pydantic models validate request fields and document the required fields and types.

### Layered architecture

The `employee_app` example separates responsibility among routers, services, repositories, database setup, and models. A router handles HTTP concerns, a service applies business rules, and a repository performs database queries.

### Service-oriented architecture

The SOA example divides functionality among independent Department, Employee, Payroll, and Notification services. The Employee Service validates a department through the Department Service and attempts to notify the employee through the Notification Service.

### SQLAlchemy and SQLite

`employee_app` uses SQLAlchemy for table models and queries, while SQLite stores records in `employees.db`. SQLAlchemy translates Python operations into database commands and does not require raw SQL for the operations in this project.

### HTTP communication between services

The SOA Employee Service uses `requests.get()` and `requests.post()` to communicate with other services. The microservices example uses an API gateway and has Payroll fetch employee data over HTTP. Request timeouts prevent calls from waiting indefinitely.

### Validation and exception handling

Pydantic validates fields such as email addresses and positive salaries. Application code raises `HTTPException` or `ValueError` responses for missing records, duplicate email addresses, invalid salary values, unavailable services, and failed downstream requests.

### In-memory versus persistent storage

Both service examples keep employee and department data in Python memory, so restarting a service clears employee registrations or restores sample records. The layered application persists employees in SQLite and keeps them after an application restart.

### Logging and trace IDs

The [logging workshop](FastAPI_Trace_Logging/README.md) uses Python logging levels, a request-scoped `ContextVar`, and console and rotating-file handlers to correlate controller, service, and repository logs. Its trace IDs are local to the application, not propagated between services; it is not distributed tracing.

## Object-Oriented Programming

Object-oriented programming (OOP) organizes code around objects that combine data and behavior. Python supports inheritance, encapsulation, polymorphism, and abstraction.

### Classes, constructors, and objects

A class is a blueprint; an object is an instance of that class. The `__init__` constructor initializes an object with the data passed when it is created. `self` refers to that particular object.

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def display_employee(self):
        print("Employee Name:", self.name)
        print("Salary:", self.salary)


employee = Employee("Irfan", 80000)
employee.display_employee()
```

### Encapsulation

Encapsulation groups data with the methods that use it and provides a controlled way to interact with that data. In Python, names such as `name` and methods such as `set_salary` are public. A leading underscore signals an internal attribute by convention; a double leading underscore, as in `__salary`, triggers name mangling to reduce accidental access or subclass name clashes. Name mangling is not a security boundary: it does not prevent deliberate access.

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.set_salary(salary)

    def set_salary(self, salary):
        if salary <= 0:
            raise ValueError("Salary must be positive")
        self.__salary = salary

    def get_salary(self):
        return self.__salary


employee = Employee("Irfan", 80000)
print(employee.get_salary())
```

### Inheritance

Inheritance lets a child class reuse and extend the attributes and methods of a parent class. For example, a `Developer` is an `Employee` with an additional technology. `super().__init__()` calls the parent constructor.

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    def display_employee(self):
        print("Employee Name:", self.name)
        print("Salary:", self.salary)


class Developer(Employee):
    def __init__(self, name, salary, technology):
        super().__init__(name, salary)
        self.technology = technology

    def display_technology(self):
        print("Technology:", self.technology)


developer = Developer("Irfan", 80000, "Python")
developer.display_employee()
developer.display_technology()
```

This prints the employee name, salary, and technology. `Developer` reuses `display_employee` without redefining it.

| Inheritance type | Meaning |
|---|---|
| Single | One child inherits from one parent |
| Multiple | One child inherits from multiple parents |
| Multilevel | A child inherits from another child |
| Hierarchical | Multiple children inherit from one parent |
| Hybrid | A combination of inheritance types |

### Method overriding and polymorphism

Method overriding occurs when a child supplies its own implementation of an inherited method. Polymorphism allows the same method call to behave differently for different objects.

```python
class Payment:
    def process_payment(self):
        print("Common payment validation")


class CreditCardPayment(Payment):
    def process_payment(self):
        super().process_payment()
        print("Processing Credit Card Payment")


class UPIPayment(Payment):
    def process_payment(self):
        super().process_payment()
        print("Processing UPI Payment")


class PayPalPayment(Payment):
    def process_payment(self):
        super().process_payment()
        print("Processing PayPal Payment")


for payment in (CreditCardPayment(), UPIPayment(), PayPalPayment()):
    payment.process_payment()
```

Each object runs its own `process_payment` implementation, which can also reuse the parent's implementation with `super()`.

### Abstraction

Abstraction exposes essential behavior while hiding implementation details. Python's `abc` module provides `ABC` and `@abstractmethod` to define required behavior. A class with unimplemented abstract methods cannot be instantiated; a concrete subclass must implement them.

```python
from abc import ABC, abstractmethod


class Payment(ABC):
    @abstractmethod
    def process_payment(self, amount):
        pass


class CreditCardPayment(Payment):
    def process_payment(self, amount):
        print(f"Processing Credit Card payment: {amount}")


class UPIPayment(Payment):
    def process_payment(self, amount):
        print(f"Processing UPI payment: {amount}")


CreditCardPayment().process_payment(5000)
UPIPayment().process_payment(2000)
```

Calling `Payment()` raises `TypeError` because `process_payment` is abstract. An abstract method can nevertheless contain an implementation: a subclass may call that implementation with `super()` if it is useful. Inheritance describes a parent-child relationship and can support reuse; abstraction describes the contract and hides implementation details. They can be used together or separately.

### Combined employee example

Each employee type inherits common data and implements the same abstract bonus method differently:

```python
from abc import ABC, abstractmethod


class Employee(ABC):
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary

    @abstractmethod
    def calculate_bonus(self):
        pass

    def display_details(self):
        print("Name:", self.name)
        print("Salary:", self.salary)


class Developer(Employee):
    def calculate_bonus(self):
        return self.salary * 0.20


class Manager(Employee):
    def calculate_bonus(self):
        return self.salary * 0.30


class Tester(Employee):
    def calculate_bonus(self):
        return self.salary * 0.15


employees = [Developer("Irfan", 80000), Manager("Rahul", 100000), Tester("Amit", 60000)]
for employee in employees:
    employee.display_details()
    print("Bonus:", employee.calculate_bonus())
```

The bonuses are `16000.0`, `30000.0`, and `9000.0`. This example combines abstraction (`Employee`), inheritance (its subclasses), overriding (`calculate_bonus`), encapsulation (data and behavior grouped in each object), and polymorphism (the same call produces different results). The loop uses the common employee interface instead of checking each concrete type.

## SOLID Design Principles

SOLID is a set of five guidelines for maintainable, extensible, and testable object-oriented design. Related ideas are **high cohesion**, where a component's responsibilities belong together, and **low coupling**, where components have few unnecessary dependencies on one another.

| Principle | Name | Goal |
|---|---|---|
| S | Single Responsibility | Give a class one reason to change |
| O | Open/Closed | Extend behavior without unnecessarily modifying existing code |
| L | Liskov Substitution | Subtypes must honor the contracts of their parent types |
| I | Interface Segregation | Prefer small, client-specific interfaces |
| D | Dependency Inversion | Depend on abstractions rather than implementation details |

### Single Responsibility Principle (SRP)

An employee class that stores data, saves to a database, generates reports, and sends email has several reasons to change. Separate those responsibilities so changes to email or storage do not require changing the employee model. For example, `EmployeeRepository.save(employee)`, `SalaryReport.generate(employee)`, and `EmailService.send_email(employee)` can each have a focused responsibility. The layered `employee_app` similarly separates models, repositories, services, and routers.

```python
class Employee:
    def __init__(self, name, salary):
        self.name = name
        self.salary = salary


class EmployeeRepository:
    def save(self, employee):
        print(f"Saving employee: {employee.name}")


class SalaryReport:
    def generate(self, employee):
        print(f"Salary report: {employee.name}, {employee.salary}")


class EmailService:
    def send_email(self, employee):
        print(f"Sending notification for: {employee.name}")


employee = Employee("Irfan", 80000)
EmployeeRepository().save(employee)
SalaryReport().generate(employee)
EmailService().send_email(employee)
```

These classes demonstrate separate responsibilities; they print messages rather than saving records or sending email.

### Open/Closed Principle (OCP)

Avoid adding a new `if` branch to a payment processor for every payment method. Instead, introduce a new implementation of a shared payment interface; the processor can use it without modification.

```python
from abc import ABC, abstractmethod


class PaymentMethod(ABC):
    @abstractmethod
    def pay(self, amount):
        pass


class CreditCardPayment(PaymentMethod):
    def pay(self, amount):
        print(f"Credit card payment: {amount}")


class UPIPayment(PaymentMethod):
    def pay(self, amount):
        print(f"UPI payment: {amount}")


class PaymentProcessor:
    def process(self, payment_method: PaymentMethod, amount):
        payment_method.pay(amount)


processor = PaymentProcessor()
processor.process(CreditCardPayment(), 1000)
processor.process(UPIPayment(), 2000)
```

A new payment method can implement `PaymentMethod` without changing `PaymentProcessor`.

### Liskov Substitution Principle (LSP)

A subtype should be usable wherever its parent is expected without breaking the parent's promised behavior. If `Bird.fly()` promises that every bird can fly, a `Penguin` subclass that raises an exception instead violates that contract. Model only flying birds with `fly()`:

```python
class Bird:
    def eat(self):
        print("Bird is eating")


class FlyingBird(Bird):
    def fly(self):
        print("Bird is flying")


class Sparrow(FlyingBird):
    def fly(self):
        print("Sparrow is flying")


class Penguin(Bird):
    def swim(self):
        print("Penguin is swimming")


def make_bird_fly(bird: FlyingBird):
    bird.fly()


make_bird_fly(Sparrow())
Penguin().swim()
```

### Interface Segregation Principle (ISP)

Clients should not be forced to depend on methods they do not need. A basic printer should not have to implement scanning or faxing. Define separate interfaces instead:

```python
from abc import ABC, abstractmethod


class Printer(ABC):
    @abstractmethod
    def print_document(self):
        pass


class Scanner(ABC):
    @abstractmethod
    def scan_document(self):
        pass


class Fax(ABC):
    @abstractmethod
    def fax_document(self):
        pass


class BasicPrinter(Printer):
    def print_document(self):
        print("Printing document")


class MultiFunctionPrinter(Printer, Scanner, Fax):
    def print_document(self):
        print("Printing document")

    def scan_document(self):
        print("Scanning document")

    def fax_document(self):
        print("Sending fax")


BasicPrinter().print_document()
MultiFunctionPrinter().scan_document()
MultiFunctionPrinter().fax_document()
```

### Dependency Inversion Principle (DIP)

High-level business logic and low-level implementations should depend on abstractions. Creating a particular database directly inside an employee service couples the service to that database. Injecting an abstraction makes implementations replaceable and easier to test.

```python
from abc import ABC, abstractmethod


class Database(ABC):
    @abstractmethod
    def save(self, data):
        pass


class MySQLDatabase(Database):
    def save(self, data):
        print(f"Saving {data} into MySQL")


class PostgreSQLDatabase(Database):
    def save(self, data):
        print(f"Saving {data} into PostgreSQL")


class EmployeeService:
    def __init__(self, database: Database):
        self.database = database

    def save_employee(self, employee):
        self.database.save(employee)


EmployeeService(MySQLDatabase()).save_employee("Irfan")
EmployeeService(PostgreSQLDatabase()).save_employee("Irfan")
```

These database classes only print messages; they do not connect to a real database. Dependency injection supplies the implementation, while dependency inversion is the design principle of depending on the abstraction.

### Practical SOLID workshop

The [order management workshop](SOLID_Order_Management/README.md) applies all five principles to a simulated e-commerce checkout. It preserves the initial design for comparison, separates payment, inventory, notifications, and persistence, and includes tests. It does not implement a real store or process payments.

## Design Patterns

A design pattern is a reusable approach to a recurring design problem. The [Singleton example](Singleton_Design_Pattern/README.md) demonstrates a creational pattern that shares one object within a process. Its simulated manager is not thread-safe and is not shared across worker processes.

The [Factory example](Factory_Design_Pattern/README.md) demonstrates centralized creation of interchangeable repositories. It is a Simple Factory, rather than the GoF Factory Method pattern, and returns sample data rather than connecting to databases.

The [MVC example](MVC_Design_Pattern/README.md) separates an employee model, a Jinja2 HTML view, and a FastAPI controller. FastAPI does not require MVC; it is an organizational choice.

| Pattern | Category | Main purpose | Example |
|---|---|---|---|
| Singleton | Creational | Control instance count within a process | Shared simulated database manager |
| Simple Factory | Creational | Centralize selection and creation of implementations | Employee repository selection |
| MVC | Architectural | Separate data, presentation, and request handling | Employee table and JSON endpoints |

These are separate learning applications, not a combined implementation. In a larger application, MVC can coexist with a service layer, a repository abstraction, a factory that selects the repository, and a process-local shared resource manager; constructor injection connects collaborators.

## Project Structure

```text
phase4/
├── README.md
├── employee_app/
│   ├── README.md
│   ├── employees.db
│   ├── main.py
│   ├── requirements.txt
│   ├── database/
│   │   └── connection.py
│   ├── models/
│   │   └── employee.py
│   ├── repositories/
│   │   └── employee_repository.py
│   ├── routers/
│   │   └── employee_router.py
│   └── services/
│       └── employee_service.py
├── SOA_Employee_Management/
│   ├── README.md
│   ├── requirements.txt
│   ├── department_service/
│   │   └── main.py
│   ├── employee_service/
│   │   └── main.py
│   ├── notification_service/
│   │   └── main.py
│   └── payroll_service/
│       └── main.py
├── Microservice_Architecture/
│   ├── README.md
│   ├── requirements.txt
│   ├── api_gateway/main.py
│   ├── employee_service/main.py
│   ├── department_service/main.py
│   ├── payroll_service/main.py
│   └── tests/test_services.py
├── SOLID_Order_Management/
│   ├── README.md
│   ├── original.py
│   ├── solid.py
│   ├── main.py
│   └── tests/test_order_service.py
├── Singleton_Design_Pattern/
│   ├── README.md
│   ├── without_singleton.py
│   ├── singleton_demo.py
│   ├── main.py
│   ├── requirements.txt
│   └── tests/test_singleton.py
├── Factory_Design_Pattern/
│   ├── README.md
│   ├── factory_demo.py
│   ├── main.py
│   ├── requirements.txt
│   └── tests/test_factory.py
├── MVC_Design_Pattern/
│   ├── README.md
│   ├── main.py
│   ├── requirements.txt
│   ├── models/employee_model.py
│   ├── controllers/employee_controller.py
│   ├── views/employees.html
│   └── tests/test_mvc.py
├── FastAPI_Trace_Logging/
│   ├── README.md
│   ├── requirements.txt
│   ├── logging_config.py
│   ├── employee_repository.py
│   ├── employee_service.py
│   ├── main.py
│   └── tests/test_logging.py
└── react-demo/
    ├── README.md
    ├── package.json
    ├── index.html
    ├── vite.config.js
    ├── eslint.config.js
    ├── public/
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── calculator.js
        ├── components/
        │   ├── Employee.jsx
        │   ├── EmployeeClass.jsx
        │   ├── EmployeeList.jsx
        │   ├── EmployeeDetails.jsx
        │   ├── CounterDemo.jsx
        │   ├── ClassCounterDemo.jsx
        │   ├── LoginDemo.jsx
        │   ├── EmployeeForm.jsx
        │   ├── TimerDemo.jsx
        │   ├── FetchUsers.jsx
        │   ├── AxiosUsers.jsx
        │   └── Child.jsx / ParentDemo.jsx
        ├── pages/
        │   ├── JavaScriptBasics.jsx
        │   ├── StateEventsPage.jsx
        │   ├── FormsPage.jsx
        │   ├── EffectsPage.jsx
        │   ├── ApiPage.jsx
        │   ├── RoutingPage.jsx
        │   └── CommunicationPage.jsx
        └── assets/
```

## Quick Setup

Most projects use Python. The React project uses Node.js and npm. The following commands assume Linux or macOS and a terminal opened in the repository root.

### Run the SOLID order workshop

```bash
python3 SOLID_Order_Management/main.py
```

No third-party packages are needed. See the [workshop README](SOLID_Order_Management/README.md) for the comparison and tests.

### Start the database-backed employee API

```bash
cd employee_app
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Open `http://127.0.0.1:8000/docs`.

### Start the SOA services

In one terminal, create and activate an environment:

```bash
cd SOA_Employee_Management
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Open four terminals using the same activated environment and run:

```bash
# Terminal 1
uvicorn department_service.main:app --port 8002 --reload

# Terminal 2
uvicorn employee_service.main:app --port 8001 --reload

# Terminal 3
uvicorn payroll_service.main:app --port 8003 --reload

# Terminal 4
uvicorn notification_service.main:app --port 8004 --reload
```

Use `http://127.0.0.1:8001/docs` for the main Employee Service. The Department, Payroll, and Notification services also have Swagger documentation at ports `8002`, `8003`, and `8004`.

### Start the microservices example

```bash
cd Microservice_Architecture
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

In four terminals with the environment activated, run:

```bash
uvicorn api_gateway.main:app --port 8000 --reload
uvicorn employee_service.main:app --port 8002 --reload
uvicorn department_service.main:app --port 8003 --reload
uvicorn payroll_service.main:app --port 8004 --reload
```

Open `http://127.0.0.1:8000/docs` for the gateway. These ports overlap with the SOA example, so stop conflicting services before starting this one.

### Run the React learning project

```bash
cd react-demo
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`. See the [React study guide](react-demo/README.md) for the syllabus, file explanations, examples, and practice exercises.

On Windows PowerShell, activate an environment with:

```powershell
.\venv\Scripts\Activate.ps1
```

## Libraries and Tools

| Library or tool | Used for | Why it is used |
|---|---|---|
| Python | Application language | Provides the functions, classes, dictionaries, and exception handling used by both examples |
| FastAPI | REST framework | Converts Python functions into HTTP endpoints and creates interactive API documentation |
| Uvicorn | ASGI server | Runs FastAPI applications locally |
| Pydantic | Request and response validation | Checks JSON data types and email formats and separates API input/output schemas |
| `email-validator` | Email validation | Provides the email-address validation used by Pydantic's `EmailStr` |
| SQLAlchemy | Database mapping and queries | Maps Python `Employee` objects to a SQLite table and executes CRUD operations |
| SQLite | Database storage | Provides file-based, local storage for `employee_app` without an external database server |
| `requests` | Cross-service HTTP calls | Sends GET and POST requests from the SOA Employee Service to other services |

## Current Limitations and Errors

No authentication or authorization is implemented. Anyone who can reach the APIs may create, view, update, or delete employee data.

The SOA services do not use a shared database or persistent employee storage. Employees are stored in a Python list and disappear when the Employee Service restarts. Departments are a fixed dictionary: departments `101`, `102`, and `103` represent IT, HR, and Finance.

The Notification Service is simulated: it prints the employee name, email, and message to its terminal instead of sending a real email.

The SOA Employee Service has a resilience boundary: department lookup failure returns `502 Bad Gateway`, while notification failure does not undo employee registration and is returned with `status: "FAILED"`.

The examples do not include Docker, a reverse proxy, service discovery, retries, circuit breakers, distributed tracing, migrations, or centralized logging. The microservices, SOLID workshop, design pattern, and logging examples include focused tests; the other examples do not include automated tests.

The database example checks that salaries are greater than zero and emails are unique. It does not impose a maximum salary, verify department names, enforce authentication, or implement pagination.

## What to Study Next

After understanding the basic flow, study database migrations, authentication and authorization, automated API tests, logging, environment-based configuration, pagination, and asynchronous HTTP calls. Then add Docker, a reverse proxy, service discovery, or a message broker only after being comfortable with the simple communication in this repository.
