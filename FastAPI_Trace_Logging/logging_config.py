"""Configure console and rotating-file logs with request-local trace IDs."""

import logging
import os
from contextvars import ContextVar
from logging.handlers import RotatingFileHandler
from pathlib import Path


trace_id_var = ContextVar("trace_id", default="SYSTEM")


class TraceIDFilter(logging.Filter):
    def filter(self, record):
        record.trace_id = trace_id_var.get()
        return True


logger = logging.getLogger("trace_logging_employee_app")
logger.setLevel(logging.DEBUG)
logger.propagate = False

if not logger.handlers:
    # Avoid adding duplicate handlers when this logger is already configured.
    log_dir = Path(os.environ.get("EMPLOYEE_LOG_DIR", Path(__file__).parent / "logs"))
    log_dir.mkdir(parents=True, exist_ok=True)
    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | TraceID=%(trace_id)s | "
        "%(filename)s:%(lineno)d | %(message)s"
    )
    console_handler = logging.StreamHandler()
    file_handler = RotatingFileHandler(
        log_dir / "application.log",
        maxBytes=1024 * 1024,
        backupCount=3,
        encoding="utf-8",
    )
    for handler in (console_handler, file_handler):
        handler.setLevel(logging.DEBUG)
        handler.setFormatter(formatter)
        handler.addFilter(TraceIDFilter())
        logger.addHandler(handler)
