# TDD and BDD Learning

This standalone workshop demonstrates test-driven development (TDD) with a calculator and behavior-driven development (BDD) with bank withdrawals. Both examples are deliberately small and independent of the employee applications.

## Structure

```text
TDD_BDD_Learning/
  README.md
  requirements.txt
  tdd_example/
    calculator.py
    test_calculator.py
  bdd_example/
    bank.py
    features/
      withdrawal.feature
      steps/
        bank_steps.py
```

## Setup

From the repository root, create a virtual environment and install the dependencies:

```bash
cd TDD_BDD_Learning
python3 -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows, activate the environment with `venv\Scripts\activate` instead. The virtual environment is local and is not committed.

## TDD: Calculator

TDD begins with a test before the business logic. Repeat the **red, green, refactor** cycle: write a failing test, implement the smallest change that passes it, then improve the code without changing behavior while keeping the tests green.

To reproduce the first cycle, temporarily replace `tdd_example/calculator.py` with:

```python
def add(a, b):
    pass
```

Start `tdd_example/test_calculator.py` with:

```python
from calculator import add


def test_add():
    assert add(10, 20) == 30
```

From `TDD_BDD_Learning`, run `python -m pytest -v tdd_example/test_calculator.py`. The test fails with `assert None == 30` because the unfinished function returns `None`: this is **red**. Replace `pass` with `return a + b` and rerun it: the test passes, giving **green**.

Next, write tests for subtraction, multiplication, division, and division by zero before implementing those functions. Importing missing functions causes a collection error, which is also a failing red-phase result. Implement the functions and rerun the tests. Finally, extract the zero check into `validate_divisor` and rerun them for **refactor**. Extracting a helper is illustrative here; an inline check is also reasonable. Restore the supplied completed files after trying these steps.

The completed example is ready to run:

```bash
python -m pytest -v tdd_example/test_calculator.py
```

The five tests cover all four operations and require `ValueError("Cannot divide by zero")` for a zero divisor. TDD can expose defects early, improve testability and maintainability, prevent regressions, and give confidence during refactoring; passing tests only cover the behaviors actually asserted.

## BDD: Bank Withdrawals

BDD describes expected business behavior in a shared language for developers, testers, analysts, and product owners. Behave runs human-readable Gherkin scenarios against Python step definitions.

| Keyword | Purpose |
|---|---|
| `Feature` | Business capability |
| `Scenario` | A specific example of behavior |
| `Given` | Initial condition |
| `When` | Action |
| `Then` | Expected outcome |
| `And` | Additional condition, action, or outcome |
| `But` | Contrasting condition, action, or outcome |
| `Scenario Outline` | A scenario repeated for each row in `Examples` |

Write the feature first. The supplied `features/withdrawal.feature` describes successful and insufficient-funds withdrawals, withdrawing the entire balance, and a scenario outline for zero and negative amounts. `features/steps/bank_steps.py` connects the statements to `BankAccount` in `bank.py`.

For the initial failing phase, temporarily replace the body of `withdraw` with `pass`; Behave will fail because the balance does not change and the result is not the expected boolean. Implement the rules in `bank.py`: reject non-positive amounts and withdrawals larger than the balance without changing it; otherwise subtract the amount and return `True`. Restore the completed implementation after experimenting.

From `TDD_BDD_Learning`, run:

```bash
cd bdd_example
python -m behave
```

The completed example reports one passing feature, five passing scenarios (including two outline examples), and 20 passing steps. This is a simplified in-memory learning example, not a financial ledger; it has no persistence, concurrency control, or production money handling.

### How Behave matches steps

For `Given the customer has a balance of 5000`, Behave finds the matching `@given("the customer has a balance of {balance:d}")` definition. Its `:d` converter parses `5000` as an integer, and Behave passes it to the function, which stores the account on the scenario's `context`. Later steps use that same context to perform the withdrawal and check its result and balance.

## Using TDD and BDD in This Repository

These are suggested approaches, not existing test suites for every application:

| Application layer | Approach and tools | Example in this repository |
|---|---|---|
| Repository | TDD with pytest and an isolated test database | `employee_app/repositories/employee_repository.py` performs SQLAlchemy queries and commits |
| Service | TDD with pytest and controlled repository dependencies | `employee_app/services/employee_service.py` validates salaries and translates database errors; it currently constructs its repository internally |
| FastAPI endpoints | TDD or BDD with pytest and FastAPI `TestClient` | `employee_app/routers/employee_router.py` handles HTTP; the JWT backend has endpoints and much of its logic in `BackEnd/main.py` rather than separate service and repository layers |
| Business workflows | BDD with Behave | Express registration or access-control expectations as scenarios; the bank example here runs against Python directly |
| React components | TDD with Vitest and React Testing Library | The JWT frontend uses React and Vite but does not currently configure a test script or these tools |
| End-to-end workflows | BDD with Behave and Playwright | Run the frontend and backend against isolated test data and drive real browser workflows; this integration is not implemented here |
| Coverage | `pytest-cov` for Python coverage; SonarQube can import coverage reports | Coverage highlights untested lines, not correctness or complete behavior; neither tool is configured by this workshop |

For example, write service tests for invalid salaries and duplicate emails, endpoint tests for status codes and authorization, and a browser scenario covering login and employee management. Use isolated databases and controlled external dependencies so tests do not alter real data. Some examples elsewhere in the repository already use `unittest`; adopting pytest is a recommendation, not a requirement to replace those tests.