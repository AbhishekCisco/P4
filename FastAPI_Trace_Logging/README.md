# FastAPI Logging with Trace IDs

This workshop replaces ad hoc `print()` statements with Python's `logging` framework. A request receives a unique trace ID that appears in logs from the controller, service, and repository, making it easier to correlate events and diagnose failures.

## Logging levels

| Level | Typical use | Example here |
|---|---|---|
| DEBUG | Detailed diagnostic information | ID received by the service or repository |
| INFO | Normal activity | Request started or employee retrieved |
| WARNING | Unexpected but manageable condition | Employee not found |
| ERROR | Operation failed | Exception and stack trace for a simulated query failure |
| CRITICAL | Severe infrastructure failure | Simulated database unavailability |

## How the example works

1. Middleware generates a UUID hex string for every request and stores it in a `ContextVar` and `request.state`. It logs the request start and, after getting a response, the status and elapsed time.
2. The controller calls `EmployeeService`, which calls `EmployeeRepository`. `TraceIDFilter` reads the request's `ContextVar` and adds the same ID to every log record from these layers. FastAPI carries the context into its worker thread for synchronous endpoint functions.
3. The middleware returns the ID in the `X-Trace-ID` response header and resets the context using the original token in `finally`. Outside a request, the default is `SYSTEM`.
4. A console handler and a rotating file handler write timestamp, severity, trace ID, filename, line number, and message. Logs are plain text with consistent fields, not JSON. `application.log` rotates at 1 MiB and retains up to three backups.

The `ContextVar` isolates concurrent requests within this application; this example generates a new ID for every request and does **not** accept or propagate IDs to other services. An end-to-end distributed trace requires an explicit propagation protocol and instrumentation, such as OpenTelemetry. Do not treat this example as distributed tracing.

## Files

| File | Purpose |
|---|---|
| `logging_config.py` | Logger, trace filter, context variable, console and rotating-file handlers |
| `employee_repository.py` | Sample data and simulated infrastructure/query failures |
| `employee_service.py` | Lookup and warning for a missing employee |
| `main.py` | Middleware, error responses, and HTTP controller |
| `tests/test_logging.py` | HTTP, correlation, concurrent-request, and logging tests |

## Run

From the repository root on Linux or macOS:

```bash
cd FastAPI_Trace_Logging
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
uvicorn main:app --reload
```

On Windows, use `python -m venv venv` and `venv\Scripts\activate`. Open http://127.0.0.1:8000/docs, or use:

```bash
curl -i http://127.0.0.1:8000/employees/101
curl -i http://127.0.0.1:8000/employees/123
curl -i http://127.0.0.1:8000/employees/500
curl -i http://127.0.0.1:8000/employees/999
```

| Request | Expected response | Logging |
|---|---|---|
| `/employees/101` | HTTP 200; employee and `trace_id` in JSON | DEBUG and INFO across layers |
| `/employees/123` | HTTP 404; `{"detail":"Employee not found"}` | WARNING |
| `/employees/500` | HTTP 500; generic message and `trace_id` in JSON | ERROR with stack trace |
| `/employees/999` | HTTP 503; generic message and `trace_id` in JSON | CRITICAL, then ERROR with stack trace |
| `/employees/not-a-number` | HTTP 422 validation error | Request start and completion |

All responses include `X-Trace-ID`; the 404 and 422 bodies use FastAPI's standard error format, so use the header to correlate them with logs. For a successful request, the response body's `trace_id` matches the header. Search the log using that ID:

```bash
grep 'TraceID=YOUR_TRACE_ID' logs/application.log
```

For example (IDs and timestamps vary):

```text
2026-01-01 10:00:00,000 | INFO | TraceID=abc123... | main.py:25 | Request started: GET /employees/101
2026-01-01 10:00:00,001 | DEBUG | TraceID=abc123... | employee_repository.py:15 | Repository received employee ID: 101
```

Logs default to `logs/application.log` inside this project, regardless of the working directory. Set `EMPLOYEE_LOG_DIR` before starting the application to use a different directory. The directory is created if needed, and failures to create or open the file are surfaced. Log files and the local virtual environment are ignored by Git.

## Tests

With the environment activated, run from this directory:

```bash
python -m unittest discover -s tests -v
```

Tests use a temporary log directory and FastAPI's test client (`httpx`). They cover all response paths, matching trace IDs across layers and errors, concurrent request isolation, context restoration, file formatting, and rotation.

## Production considerations

The repository is an in-memory simulation; IDs 500 and 999 deliberately trigger failures and there is no real database. Never log passwords, tokens, sensitive personal data, or full request bodies without an appropriate policy. Protect and retain log files according to your security requirements. The single rotating file handler is not designed for multiple worker processes writing and rotating the same file; use a centralized logging solution or process-safe logging strategy in production. Logs do not replace metrics or distributed tracing.
