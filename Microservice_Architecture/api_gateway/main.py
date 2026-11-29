from fastapi import FastAPI, HTTPException, Response
import requests


app = FastAPI(title="Employee API Gateway")

EMPLOYEE_URL = "http://127.0.0.1:8002"
DEPARTMENT_URL = "http://127.0.0.1:8003"
PAYROLL_URL = "http://127.0.0.1:8004"


def forward_request(method: str, url: str, response: Response, body=None):
    try:
        downstream = requests.request(method, url, json=body, timeout=5)
        result = downstream.json()
    except (requests.RequestException, ValueError):
        raise HTTPException(status_code=502, detail="Downstream service unavailable or invalid response")
    response.status_code = downstream.status_code
    return result


@app.get("/")
def home():
    return {"message": "API Gateway Running"}


@app.get("/employees/{employee_id}")
def get_employee(employee_id: int, response: Response):
    return forward_request("GET", f"{EMPLOYEE_URL}/employees/{employee_id}", response)


@app.get("/employees")
def get_all_employees(response: Response):
    return forward_request("GET", f"{EMPLOYEE_URL}/employees", response)


@app.post("/employees", status_code=201)
def create_employee(employee: dict, response: Response):
    return forward_request("POST", f"{EMPLOYEE_URL}/employees", response, employee)


@app.get("/departments/{department_id}")
def get_department(department_id: int, response: Response):
    return forward_request("GET", f"{DEPARTMENT_URL}/departments/{department_id}", response)


@app.get("/payroll/{employee_id}")
def get_payroll(employee_id: int, response: Response):
    return forward_request("GET", f"{PAYROLL_URL}/payroll/{employee_id}", response)