# MVC Design Pattern: Employee Management

Model-View-Controller (MVC) separates data and domain logic, presentation, and request coordination. FastAPI does not enforce MVC; this example organizes an application using MVC principles.

| Component | File | Responsibility |
|---|---|---|
| Model | `models/employee_model.py` | Holds sample employee data and retrieves records |
| View | `views/employees.html` | Uses Jinja2 to render an HTML employee table |
| Controller | `controllers/employee_controller.py` | Handles requests, calls the model, and returns a view or JSON |
| Application | `main.py` | Creates the FastAPI app and registers the controller |

## Setup and run

From the repository root on Linux or macOS:

```bash
cd MVC_Design_Pattern
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

On Windows, use `python -m venv venv` and `venv\Scripts\activate` instead. Open http://127.0.0.1:8000/employees for the HTML table or http://127.0.0.1:8000/docs for the API documentation.

| Request | Response |
|---|---|
| `GET /` | `{"message": "Welcome to MVC Application"}` |
| `GET /employees` | HTML table with Rahul, Priya, and Amit |
| `GET /employees/101` | `{"id": 101, "name": "Rahul", "department": "IT", "salary": 50000}` |
| `GET /employees/999` | HTTP 404, `{"detail": "Employee not found"}` |
| `GET /employees/not-an-id` | HTTP 422 validation error |

For the table, the browser sends `GET /employees`; the registered controller asks the model for records, passes them to the Jinja2 view, and returns the rendered HTML. For an individual employee, the controller returns JSON instead. The template path is resolved from the controller file so rendering does not depend on the shell's working directory.

## Tests

With the environment activated, run from this directory:

```bash
python -m unittest discover -s tests -v
```

The tests cover model lookup, the home and employee endpoints, 404/validation errors, and rendering the complete HTML table from another working directory. `httpx` is used by FastAPI's test client.

## Learning notes and limitations

MVC separates presentation changes from the model and makes responsibilities easier to test. The model uses fixed in-memory data, not a database; there is no authentication or production persistence. This standalone example does **not** combine the Singleton and Factory workshops. In a larger application, the controller and view could use a service layer that receives a repository created by a factory, while a separately managed process-local resource manager supplies shared resources. Constructor injection connects the components; each pattern has a distinct purpose.
