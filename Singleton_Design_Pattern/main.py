"""Both endpoints use the same simulated manager within one process."""

from fastapi import FastAPI

from singleton_demo import DatabaseConnection


app = FastAPI(title="Singleton Pattern Demo")


@app.get("/employees")
def get_employees():
    db = DatabaseConnection()
    return {
        "service": "Employee Service",
        "connection": db.get_connection(),
        "object_id": id(db),
    }


@app.get("/departments")
def get_departments():
    db = DatabaseConnection()
    return {
        "service": "Department Service",
        "connection": db.get_connection(),
        "object_id": id(db),
    }
