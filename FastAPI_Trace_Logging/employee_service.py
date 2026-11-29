"""Service layer logs business outcomes and translates missing employees."""

from fastapi import HTTPException

from employee_repository import EmployeeRepository
from logging_config import logger


class EmployeeService:
    def __init__(self):
        self.repository = EmployeeRepository()

    def get_employee(self, employee_id: int):
        logger.debug("Service processing employee ID: %s", employee_id)
        employee = self.repository.get_employee(employee_id)
        if employee is None:
            logger.warning("Employee not found: %s", employee_id)
            raise HTTPException(status_code=404, detail="Employee not found")

        logger.info("Employee retrieved successfully: %s", employee_id)
        return employee
