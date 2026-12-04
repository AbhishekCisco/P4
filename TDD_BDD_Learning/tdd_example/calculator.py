def add(a, b):
    return a + b


def subtract(a, b):
    return a - b


def multiply(a, b):
    return a * b


def validate_divisor(b):
    if b == 0:
        raise ValueError("Cannot divide by zero")


def divide(a, b):
    validate_divisor(b)
    return a / b