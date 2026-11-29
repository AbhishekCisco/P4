import unittest
from unittest.mock import Mock, patch

from fastapi import HTTPException, Response
import requests

from api_gateway import main as gateway
from department_service import main as department
from employee_service import main as employee
from payroll_service import main as payroll


class ServiceTests(unittest.TestCase):
    def test_employee_and_department_lookup(self):
        self.assertEqual(employee.get_employee(101)["name"], "Irfan")
        self.assertEqual(department.get_department(10)["name"], "IT")
        for lookup in (employee.get_employee, department.get_department):
            with self.assertRaises(HTTPException) as error:
                lookup(999)
            self.assertEqual(error.exception.status_code, 404)

    def test_create_employee_and_reject_duplicate(self):
        new_employee = employee.Employee(id=103, name="Asha", department_id=10, salary=70000)
        try:
            self.assertEqual(employee.create_employee(new_employee)["name"], "Asha")
            self.assertEqual(employee.get_employee(103)["salary"], 70000)
            with self.assertRaises(HTTPException) as error:
                employee.create_employee(new_employee)
            self.assertEqual(error.exception.status_code, 409)
        finally:
            employee.employees.pop(103, None)

    @patch("payroll_service.main.requests.get")
    def test_payroll_calculates_tax_and_handles_missing_employee(self, get):
        get.return_value = Mock(status_code=200, json=Mock(return_value=employee.get_employee(101)))
        self.assertEqual(payroll.calculate_payroll(101)["net_salary"], 45000)
        get.assert_called_with("http://127.0.0.1:8002/employees/101", timeout=5)
        get.return_value.status_code = 404
        with self.assertRaises(HTTPException) as error:
            payroll.calculate_payroll(999)
        self.assertEqual(error.exception.status_code, 404)

    @patch("api_gateway.main.requests.request")
    def test_gateway_preserves_status_and_handles_unavailable_service(self, request):
        request.return_value = Mock(status_code=404, json=Mock(return_value={"detail": "Employee not found"}))
        response = Response()
        self.assertEqual(gateway.get_employee(999, response)["detail"], "Employee not found")
        self.assertEqual(response.status_code, 404)
        request.side_effect = requests.ConnectionError()
        with self.assertRaises(HTTPException) as error:
            gateway.get_employee(101, Response())
        self.assertEqual(error.exception.status_code, 502)


if __name__ == "__main__":
    unittest.main()