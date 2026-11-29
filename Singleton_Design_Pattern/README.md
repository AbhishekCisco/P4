# Singleton Design Pattern

The Singleton creational pattern provides a common access point to one instance of a class within a process. Potential uses include configuration, logging, a cache manager, or a database connection-pool manager.

## Compare the examples

- `without_singleton.py` creates three independent `DatabaseConnection` objects. Each constructor runs, and both identity comparisons are `False`.
- `singleton_demo.py` overrides `__new__`: `_instance` starts as `None`, the first call creates the object with `super().__new__(cls)`, and subsequent calls return it. It prints two `True` values and three equal IDs. The actual IDs vary between runs.
- `main.py` uses that same simulated manager in two FastAPI endpoints.

From the repository root:

```bash
python3 Singleton_Design_Pattern/without_singleton.py
python3 Singleton_Design_Pattern/singleton_demo.py
```

## FastAPI setup and execution

```bash
cd Singleton_Design_Pattern
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

On Windows, activate with `venv\Scripts\activate`. Open http://127.0.0.1:8000/docs and try `GET /employees` and `GET /departments`. Both responses contain their service name, a simulated connection message, and the same `object_id` when handled by the same process.

## Tests

With the environment activated, run from this directory:

```bash
python -m unittest discover -s tests -v
```

`httpx` is used by FastAPI's test client. Tests verify normal versus singleton identity and both HTTP endpoints.

## Limitations

This is a teaching example, not a real database connection or connection pool. Its lazy creation is **not thread-safe** and only controls this particular class's instances within a process; separate Uvicorn workers and reloads have their own instances. `__init__`, if added, would run on every construction call unless separately guarded. Production resource management should use appropriate synchronization or FastAPI lifespan management with a connection pool. Object IDs are exposed only for demonstration and should not be exposed in a production API.
