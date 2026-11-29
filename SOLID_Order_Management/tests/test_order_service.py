import contextlib
import io
import unittest
from unittest.mock import Mock, call

from solid import (
    CardPayment,
    InventoryService,
    MySQLOrderRepository,
    NotificationService,
    OrderService,
    PayPalPayment,
    UPIPayment,
)


class OrderServiceTests(unittest.TestCase):
    def setUp(self):
        self.product = {"name": "Laptop", "price": 50000, "stock": 10}
        self.payment = Mock()
        self.inventory = Mock(wraps=InventoryService())
        self.notification = Mock()
        self.repository = Mock()
        self.service = OrderService(
            self.payment, self.inventory, self.notification, self.repository
        )

    def test_successful_order_uses_each_collaborator(self):
        result = self.service.create_order("Irfan", self.product, 2)

        self.assertEqual(result, "Order placed successfully")
        self.assertEqual(self.product["stock"], 8)
        self.payment.pay.assert_called_once_with(100000)
        self.inventory.check_stock.assert_called_once_with(self.product, 2)
        self.inventory.reduce_stock.assert_called_once_with(self.product, 2)
        self.repository.save.assert_called_once_with({
            "customer": "Irfan", "product": "Laptop", "quantity": 2, "amount": 100000
        })
        self.notification.send_order_confirmation.assert_called_once_with("Irfan")

    def test_insufficient_stock_does_not_perform_checkout(self):
        self.assertEqual(
            self.service.create_order("Irfan", self.product, 11), "Insufficient stock"
        )
        self.assertEqual(self.product["stock"], 10)
        self.payment.pay.assert_not_called()
        self.inventory.reduce_stock.assert_not_called()
        self.repository.save.assert_not_called()
        self.notification.send_order_confirmation.assert_not_called()

    def test_invalid_quantity_is_rejected_before_side_effects(self):
        for quantity in (0, -1, 1.5, True):
            with self.subTest(quantity=quantity):
                with self.assertRaisesRegex(ValueError, "positive integer"):
                    self.service.create_order("Irfan", self.product, quantity)
        self.assertEqual(self.product["stock"], 10)
        self.inventory.check_stock.assert_not_called()
        self.payment.pay.assert_not_called()
        self.repository.save.assert_not_called()
        self.notification.send_order_confirmation.assert_not_called()

    def test_payment_failure_stops_remaining_steps(self):
        self.payment.pay.side_effect = RuntimeError("payment failed")
        with self.assertRaisesRegex(RuntimeError, "payment failed"):
            self.service.create_order("Irfan", self.product, 2)
        self.assertEqual(self.product["stock"], 10)
        self.inventory.reduce_stock.assert_not_called()
        self.repository.save.assert_not_called()
        self.notification.send_order_confirmation.assert_not_called()

    def test_all_payment_methods_follow_the_simulated_contract(self):
        for payment, label in (
            (UPIPayment(), "UPI"),
            (CardPayment(), "Card"),
            (PayPalPayment(), "PayPal"),
        ):
            with self.subTest(payment=label):
                output = io.StringIO()
                with contextlib.redirect_stdout(output):
                    payment.pay(100000)
                self.assertEqual(output.getvalue(), f"{label} payment successful: 100000\n")

    def test_checkout_steps_are_ordered(self):
        collaborators = Mock()
        collaborators.attach_mock(self.payment, "payment")
        collaborators.attach_mock(self.inventory, "inventory")
        collaborators.attach_mock(self.repository, "repository")
        collaborators.attach_mock(self.notification, "notification")
        self.service.create_order("Irfan", self.product, 2)
        self.assertEqual(collaborators.mock_calls, [
            call.inventory.check_stock(self.product, 2),
            call.payment.pay(100000),
            call.inventory.reduce_stock(self.product, 2),
            call.repository.save({
                "customer": "Irfan", "product": "Laptop", "quantity": 2, "amount": 100000
            }),
            call.notification.send_order_confirmation("Irfan"),
        ])

    def test_sample_output(self):
        service = OrderService(
            UPIPayment(), InventoryService(), NotificationService(), MySQLOrderRepository()
        )
        output = io.StringIO()
        with contextlib.redirect_stdout(output):
            print(service.create_order("Irfan", self.product, 2))
        self.assertEqual(output.getvalue(), (
            "UPI payment successful: 100000\n"
            "Inventory updated\n"
            "Order saved into MySQL\n"
            "Order confirmation sent to Irfan\n"
            "Order placed successfully\n"
        ))


if __name__ == "__main__":
    unittest.main()
