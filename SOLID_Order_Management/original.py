"""The original design, kept intentionally problematic for comparison."""

from dataclasses import dataclass


@dataclass
class Customer:
    name: str
    payment_type: str


@dataclass
class Product:
    name: str
    price: int
    stock: int


class MySQLDatabase:
    def save_order(self, customer, product, quantity):
        print("Saving order into MySQL database")


class OrderManager:
    def __init__(self):
        # Originally the manager creates a specific database itself.
        self.db = MySQLDatabase()

    def create_order(self, customer, product, quantity):
        if product.stock >= quantity:
            amount = product.price * quantity

            # Originally each new payment type requires another branch here.
            if customer.payment_type == "UPI":
                print("Processing UPI payment")
            elif customer.payment_type == "CARD":
                print("Processing Card payment")

            # Inventory, persistence, and notification also live in this class.
            product.stock -= quantity
            self.db.save_order(customer, product, quantity)
            print("Sending order confirmation email")
            return "Order placed successfully"

        return "Insufficient stock"
