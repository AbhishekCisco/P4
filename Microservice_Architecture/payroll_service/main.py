from fastapi import FastAPI, HTTPException
import requests


app = FastAPI(title="Payroll Service")

EMPLOYEE_SERVICE_URL = "http://127.0.0.1:8002"


@app.get("/")
def home():
    return {"message": "Payroll Service Running"}


@app.get("/payroll/{employee_id}")
def calculate_payroll(employee_id: int):
    try:
        response = requests.get(
            f"{EMPLOYEE_SERVICE_URL}/employees/{employee_id}", timeout=5
        )
    except requests.RequestException:
        raise HTTPException(status_code=502, detail="Employee Service unavailable")

    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="Employee not found")
    if response.status_code != 200:
        raise HTTPException(status_code=502, detail="Employee Service request failed")

    try:
        employee = response.json()
        salary = employee["salary"]
        employee_name = employee["name"]
        tax = salary * 0.10
    except (ValueError, KeyError, TypeError):
        raise HTTPException(status_code=502, detail="Invalid Employee Service response")

    return {
        "employee_id": employee_id,
        "employee_name": employee_name,
        "gross_salary": salary,
        "tax": tax,
        "net_salary": salary - tax,
    }