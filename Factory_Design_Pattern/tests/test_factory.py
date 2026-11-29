import unittest

from fastapi.testclient import TestClient

from factory_demo import (
    EmployeeService,
    MongoDBRepository,
    MySQLRepository,
    RepositoryFactory,
    SQLiteRepository,
)
from main import app


class FactoryTests(unittest.TestCase):
    def test_factory_returns_each_repository_and_service_uses_it(self):
        cases = (
            ("sqlite", SQLiteRepository, 101),
            ("mysql", MySQLRepository, 201),
            ("mongodb", MongoDBRepository, 301),
        )
        for db_type, expected_class, first_id in cases:
            with self.subTest(db_type=db_type):
                repository = RepositoryFactory.create_repository(db_type)
                self.assertIsInstance(repository, expected_class)
                self.assertEqual(EmployeeService(repository).get_employees()[0]["id"], first_id)

    def test_factory_rejects_unknown_database(self):
        with self.assertRaisesRegex(ValueError, "Unsupported database"):
            RepositoryFactory.create_repository("oracle")

    def test_endpoints_return_expected_employees(self):
        with TestClient(app) as client:
            for db_type, expected_id in (("sqlite", 101), ("mysql", 201), ("mongodb", 301)):
                with self.subTest(db_type=db_type):
                    response = client.get(f"/employees/{db_type}")
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.json()["database"], db_type)
                    self.assertEqual(response.json()["employees"][0]["id"], expected_id)
            response = client.get("/employees/oracle")
            self.assertEqual(response.status_code, 400)
            self.assertEqual(response.json(), {"detail": "Unsupported database"})


if __name__ == "__main__":
    unittest.main()
