import asyncio
import logging
import os
import tempfile
import unittest
from logging.handlers import RotatingFileHandler
from pathlib import Path

import httpx
from fastapi.testclient import TestClient


log_directory = tempfile.TemporaryDirectory()
previous_log_dir = os.environ.get("EMPLOYEE_LOG_DIR")
os.environ["EMPLOYEE_LOG_DIR"] = log_directory.name

from logging_config import TraceIDFilter, logger, trace_id_var
from main import app


def tearDownModule():
    for handler in list(logger.handlers):
        logger.removeHandler(handler)
        handler.close()
    if previous_log_dir is None:
        os.environ.pop("EMPLOYEE_LOG_DIR", None)
    else:
        os.environ["EMPLOYEE_LOG_DIR"] = previous_log_dir
    log_directory.cleanup()


class CollectingHandler(logging.Handler):
    def __init__(self):
        super().__init__()
        self.records = []
        self.addFilter(TraceIDFilter())

    def emit(self, record):
        self.records.append(record)


class TraceLoggingTests(unittest.TestCase):
    def setUp(self):
        self.collector = CollectingHandler()
        logger.addHandler(self.collector)
        self.addCleanup(logger.removeHandler, self.collector)

    def test_success_and_missing_employee(self):
        with TestClient(app) as client:
            response = client.get("/employees/101")
            missing = client.get("/employees/123")
            invalid = client.get("/employees/not-a-number")
        self.assertEqual(response.status_code, 200)
        trace = response.headers["X-Trace-ID"]
        self.assertRegex(trace, r"^[0-9a-f]{32}$")
        self.assertEqual(response.json(), {
            "trace_id": trace,
            "employee": {"id": 101, "name": "Rahul", "salary": 50000},
        })
        self.assertEqual(missing.status_code, 404)
        self.assertEqual(missing.json(), {"detail": "Employee not found"})
        self.assertEqual(invalid.status_code, 422)
        self.assertRegex(missing.headers["X-Trace-ID"], r"^[0-9a-f]{32}$")
        self.assertRegex(invalid.headers["X-Trace-ID"], r"^[0-9a-f]{32}$")
        self.assertNotEqual(trace, missing.headers["X-Trace-ID"])
        records = [r for r in self.collector.records if r.trace_id == trace]
        for expected in (
            "Request started", "Controller received", "Service processing",
            "Repository received", "Employee retrieved successfully", "Request completed",
        ):
            self.assertTrue(any(expected in r.getMessage() for r in records), expected)
        self.assertTrue(any(
            r.levelno == logging.WARNING and r.trace_id == missing.headers["X-Trace-ID"]
            for r in self.collector.records
        ))

    def test_failure_responses_and_stack_traces(self):
        with TestClient(app) as client:
            for employee_id, status, message in (
                (999, 503, "Service unavailable"),
                (500, 500, "Internal server error"),
            ):
                with self.subTest(employee_id=employee_id):
                    response = client.get(f"/employees/{employee_id}")
                    trace = response.headers["X-Trace-ID"]
                    self.assertEqual(response.status_code, status)
                    self.assertEqual(response.json(), {"message": message, "trace_id": trace})
                    records = [r for r in self.collector.records if r.trace_id == trace]
                    self.assertTrue(any(r.levelno == logging.ERROR and r.exc_info for r in records))
                    self.assertTrue(any("Request completed" in r.getMessage() for r in records))
                    if employee_id == 999:
                        self.assertTrue(any(r.levelno == logging.CRITICAL for r in records))

    def test_concurrent_requests_have_isolated_context(self):
        async def make_requests():
            token = trace_id_var.set("outer-context")
            try:
                transport = httpx.ASGITransport(app=app)
                async with httpx.AsyncClient(transport=transport, base_url="http://test") as client:
                    responses = await asyncio.gather(*(client.get("/employees/101") for _ in range(12)))
                self.assertEqual(trace_id_var.get(), "outer-context")
                return responses
            finally:
                trace_id_var.reset(token)

        responses = asyncio.run(make_requests())
        traces = {response.headers["X-Trace-ID"] for response in responses}
        self.assertEqual(len(traces), 12)
        for response in responses:
            trace = response.headers["X-Trace-ID"]
            self.assertEqual(response.json()["trace_id"], trace)
            records = [r for r in self.collector.records if r.trace_id == trace]
            self.assertTrue(any("Repository received" in r.getMessage() for r in records))
            self.assertTrue(any("Request completed" in r.getMessage() for r in records))
        self.assertEqual(trace_id_var.get(), "SYSTEM")

    def test_handlers_format_and_rotation_configuration(self):
        handlers = list(logger.handlers)
        file_handler = next(h for h in handlers if isinstance(h, RotatingFileHandler))
        self.assertEqual(file_handler.maxBytes, 1024 * 1024)
        self.assertEqual(file_handler.backupCount, 3)
        token = trace_id_var.set("test-trace")
        try:
            logger.info("File logging test")
        finally:
            trace_id_var.reset(token)
        file_handler.flush()
        log_text = (Path(log_directory.name) / "application.log").read_text(encoding="utf-8")
        self.assertRegex(log_text, r"INFO \| TraceID=test-trace \| .*File logging test")
        try:
            file_handler.maxBytes = 1
            logger.info("Test rotation")
            self.assertTrue((Path(log_directory.name) / "application.log.1").exists())
        finally:
            file_handler.maxBytes = 1024 * 1024
        self.assertEqual(trace_id_var.get(), "SYSTEM")


if __name__ == "__main__":
    unittest.main()
