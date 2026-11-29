# Employee Microservice Architecture

Four FastAPI applications demonstrate an API gateway and independent employee, department, and payroll services. Each service runs as a separate process. Employee and department data live in Python dictionaries and reset to their sample values on restart. In production, each service should own its persistent database.

## Structure

```text
Microservice_Architecture/
├── api_gateway/main.py
├── employee_service/main.py
├── department_service/main.py
├── payroll_service/main.py
├── tests/test_services.py
├── requirements.txt
└── README.md
```

## Setup

From the repository root on Linux or macOS:

```bash
cd Microservice_Architecture
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell:

```powershell
cd Microservice_Architecture
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

## Run

Open four terminals in `Microservice_Architecture`, activate the same virtual environment in each, and run one command per terminal:

```bash
uvicorn api_gateway.main:app --host 127.0.0.1 --port 8000 --reload
uvicorn employee_service.main:app --host 127.0.0.1 --port 8002 --reload
uvicorn department_service.main:app --host 127.0.0.1 --port 8003 --reload
uvicorn payroll_service.main:app --host 127.0.0.1 --port 8004 --reload
```

The ports are shared with the separate SOA example, so stop any conflicting services before starting this project. The gateway's interactive documentation is at http://127.0.0.1:8000/docs. Each service also provides `/docs` on its own port.

## API

The gateway forwards these endpoints:

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | Gateway status |
| GET | `/employees` | List employees |
| GET | `/employees/{employee_id}` | Retrieve an employee |
| POST | `/employees` | Create an employee |
| GET | `/departments/{department_id}` | Retrieve a department |
| GET | `/payroll/{employee_id}` | Calculate payroll |

Try the gateway:

```bash
curl http://127.0.0.1:8000/employees/101
curl http://127.0.0.1:8000/departments/10
curl http://127.0.0.1:8000/payroll/101
curl -X POST http://127.0.0.1:8000/employees \
  -H 'Content-Type: application/json' \
  -d '{"id": 103, "name": "Asha", "department_id": 10, "salary": 70000}'
```

Payroll requests go from the gateway to the Payroll Service, which fetches the employee from the Employee Service on port 8002. It subtracts 10% tax from the employee's salary; for employee 101, gross salary is 50000, tax is 5000, and net salary is 45000. Unknown records return 404, duplicate employee IDs return 409, and unavailable downstream services return 502. Salary must be positive. The employee service does not validate whether a department ID exists.

## Tests

With the environment activated, run from `Microservice_Architecture`:

```bash
python -m unittest discover -s tests -v
```

This example has no authentication, persistent storage, service discovery, or production resilience features.