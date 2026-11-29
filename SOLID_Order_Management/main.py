"""Run the redesigned workshop example."""

from solid import (
    InventoryService,
    MySQLOrderRepository,
    NotificationService,
    OrderService,
    Product,
    UPIPayment,
)


def main() -> None:
    product: Product = {"name": "Laptop", "price": 50000, "stock": 10}
    order_service = OrderService(
        UPIPayment(),
        InventoryService(),
        NotificationService(),
        MySQLOrderRepository(),
    )
    print(order_service.create_order("Irfan", product, 2))


if __name__ == "__main__":
    main()
