"""A small, simulated checkout redesigned around focused dependencies."""

from abc import ABC, abstractmethod
from typing import Protocol, TypedDict


class Product(TypedDict):
    name: str
    price: int
    stock: int


class Order(TypedDict):
    customer: str
    product: str
    quantity: int
    amount: int


class PaymentMethod(ABC):
    """Simulate a successful payment of the supplied amount."""

    @abstractmethod
    def pay(self, amount: int) -> None:
        """Report a successful simulated payment."""


# The original payment branches are replaced by interchangeable implementations.
class UPIPayment(PaymentMethod):
    def pay(self, amount: int) -> None:
        print(f"UPI payment successful: {amount}")


class CardPayment(PaymentMethod):
    def pay(self, amount: int) -> None:
        print(f"Card payment successful: {amount}")


class PayPalPayment(PaymentMethod):
    def pay(self, amount: int) -> None:
        print(f"PayPal payment successful: {amount}")


class Inventory(Protocol):
    def check_stock(self, product: Product, quantity: int) -> bool: ...

    def reduce_stock(self, product: Product, quantity: int) -> None: ...


class InventoryService:
    def check_stock(self, product: Product, quantity: int) -> bool:
        return product["stock"] >= quantity

    def reduce_stock(self, product: Product, quantity: int) -> None:
        product["stock"] -= quantity
        print("Inventory updated")


class OrderNotifier(Protocol):
    def send_order_confirmation(self, customer: str) -> None: ...


class NotificationService:
    def send_order_confirmation(self, customer: str) -> None:
        print(f"Order confirmation sent to {customer}")


class OrderRepository(ABC):
    @abstractmethod
    def save(self, order: Order) -> None:
        """Save an order using the selected repository."""


class MySQLOrderRepository(OrderRepository):
    def save(self, order: Order) -> None:
        # This is a placeholder, not a real MySQL connection.
        print("Order saved into MySQL")


class OrderService:
    def __init__(
        self,
        payment_method: PaymentMethod,
        inventory_service: Inventory,
        notification_service: OrderNotifier,
        order_repository: OrderRepository,
    ) -> None:
        # Unlike the original, the caller supplies the collaborators.
        self.payment_method = payment_method
        self.inventory_service = inventory_service
        self.notification_service = notification_service
        self.order_repository = order_repository

    def create_order(self, customer: str, product: Product, quantity: int) -> str:
        if isinstance(quantity, bool) or not isinstance(quantity, int) or quantity <= 0:
            raise ValueError("Quantity must be a positive integer")

        if not self.inventory_service.check_stock(product, quantity):
            return "Insufficient stock"

        amount = product["price"] * quantity
        self.payment_method.pay(amount)
        self.inventory_service.reduce_stock(product, quantity)

        order: Order = {
            "customer": customer,
            "product": product["name"],
            "quantity": quantity,
            "amount": amount,
        }
        self.order_repository.save(order)
        self.notification_service.send_order_confirmation(customer)
        return "Order placed successfully"
