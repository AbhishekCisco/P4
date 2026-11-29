# Factory Design Pattern

A factory centralizes object creation so clients can request a suitable implementation without constructing a concrete class themselves. Common examples include payment gateways, notification providers, storage backends, and report generators.

## Employee repository scenario

`factory_demo.py` defines an `EmployeeRepository` abstraction and SQLite, MySQL, and MongoDB implementations. `RepositoryFactory.create_repository(db_type)` chooses one, while `EmployeeService` receives the chosen repository through its constructor and uses the common `get_employees()` interface. All data is hard-coded: no database is connected or required.

This is a **Simple Factory**, not the formal GoF Factory Method: the latter uses a creator abstraction and subclasses that decide which product to instantiate. Adding a backend here requires modifying the factory, but not `EmployeeService`. The factory centralizes the choice; it does not eliminate all dependencies on concrete types.

## Python example

From the repository root, run:

```bash
python3 Factory_Design_Pattern/factory_demo.py
```

Enter `sqlite`, `mysql`, or `mongodb` in lowercase. For `mysql`, the service returns John and David's sample records. Any other input raises `ValueError: Unsupported database`. The interactive code is guarded by `if __name__ == "__main__"` so importing it does not prompt.

## FastAPI example

```bash
cd Factory_Design_Pattern
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

On Windows, activate with `venv\Scripts\activate`. Open http://127.0.0.1:8000/docs and try:

| Endpoint | Result |
|---|---|
| `GET /employees/sqlite` | SQLite sample records |
| `GET /employees/mysql` | MySQL sample records |
| `GET /employees/mongodb` | MongoDB sample records |
| `GET /employees/oracle` | HTTP 400, `{"detail": "Unsupported database"}` |

For example, `/employees/mysql` returns:

```json
{"database": "mysql", "employees": [{"id": 201, "name": "John", "db": "MySQL"}, {"id": 202, "name": "David", "db": "MySQL"}]}
```

## Tests

With the environment activated, run from this directory:

```bash
python -m unittest discover -s tests -v
```

The tests cover all three factories and HTTP responses, dependency use by the service, and unsupported backends. `httpx` is used by FastAPI's test client. These examples are for learning, not database access or production configuration.
