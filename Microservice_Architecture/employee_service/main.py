from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field


app = FastAPI(title="Employee Service")

employees = {
    101: {"id": 101, "name": "Irfan", "department_id": 10, "salary": 50000},
    102: {"id": 102, "name": "Rahul", "department_id": 20, "salary": 60000},
}


class Employee(BaseModel):
    id: int
    name: str
    department_id: int
    salary: float = Field(gt=0)


@app.get("/")
def home():
    return {"message": "Employee Service Running"}


@app.get("/employees/{employee_id}")
def get_employee(employee_id: int):
    employee = employees.get(employee_id)
    if employee is None:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee


@app.get("/employees")
def get_all_employees():
    return list(employees.values())


@app.post("/employees", status_code=201)
def create_employee(employee: Employee):
    if employee.id in employees:
        raise HTTPException(status_code=409, detail="Employee already exists")
    employees[employee.id] = employee.model_dump()
    return employees[employee.id]