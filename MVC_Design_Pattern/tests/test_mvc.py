import os
import tempfile
import unittest

from fastapi.testclient import TestClient

from main import app
from models.employee_model import EmployeeModel


class MVCTests(unittest.TestCase):
    def test_model_lists_and_finds_employees(self):
        model = EmployeeModel()
        self.assertEqual(len(model.get_all_employees()), 3)
        self.assertEqual(model.get_employee_by_id(101)["name"], "Rahul")
        self.assertIsNone(model.get_employee_by_id(999))

    def test_home_and_employee_responses(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/").json(), {"message": "Welcome to MVC Application"})
            employee = client.get("/employees/101")
            self.assertEqual(employee.status_code, 200)
            self.assertEqual(employee.json(), {
                "id": 101, "name": "Rahul", "department": "IT", "salary": 50000
            })
            missing = client.get("/employees/999")
            self.assertEqual(missing.status_code, 404)
            self.assertEqual(missing.json(), {"detail": "Employee not found"})
            self.assertEqual(client.get("/employees/not-an-id").status_code, 422)

    def test_html_view_renders_all_rows_from_any_working_directory(self):
        previous_directory = os.getcwd()
        try:
            with tempfile.TemporaryDirectory() as directory:
                os.chdir(directory)
                with TestClient(app) as client:
                    response = client.get("/employees")
        finally:
            os.chdir(previous_directory)
        self.assertEqual(response.status_code, 200)
        self.assertIn("text/html", response.headers["content-type"])
        for value in ("Employee Management System", "Rahul", "Priya", "Amit",
                      "IT", "HR", "Finance", "50000", "60000", "70000"):
            with self.subTest(value=value):
                self.assertIn(value, response.text)


if __name__ == "__main__":
    unittest.main()
