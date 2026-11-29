import unittest

from fastapi.testclient import TestClient

from main import app
from singleton_demo import DatabaseConnection
from without_singleton import DatabaseConnection as SeparateConnection


class SingletonTests(unittest.TestCase):
    def test_normal_objects_are_distinct(self):
        self.assertIsNot(SeparateConnection(), SeparateConnection())

    def test_singleton_objects_are_identical(self):
        self.assertIs(DatabaseConnection(), DatabaseConnection())

    def test_endpoints_share_instance_and_return_expected_responses(self):
        with TestClient(app) as client:
            employees = client.get("/employees")
            departments = client.get("/departments")
        self.assertEqual(employees.status_code, 200)
        self.assertEqual(departments.status_code, 200)
        self.assertEqual(employees.json()["service"], "Employee Service")
        self.assertEqual(departments.json()["service"], "Department Service")
        self.assertEqual(employees.json()["connection"], "Database connection successful")
        self.assertEqual(employees.json()["object_id"], departments.json()["object_id"])


if __name__ == "__main__":
    unittest.main()
