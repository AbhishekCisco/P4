# SOLID Workshop: E-Commerce Order Management

This workshop compares an initial checkout design with a small SOLID-oriented redesign. Read the original first, then follow the redesigned checkout from `main.py` into `solid.py`. The examples use only the Python standard library.

## Business scenario and scope

An online shop may need registration and login, product browsing, a shopping cart, orders, payments, tracking, email notifications, cancellations, and refunds. The proposed system might also have user, product, inventory, notification, payment, and database managers.

**This exercise implements only a simulated single-product order creation flow.** There is no actual shopping application, authentication, cart, tracking, cancellation, refund, database, payment gateway, or email delivery. The original and redesigned versions are separate demonstrations; their product representations are intentionally different to match the workshop examples.

## Files and running the example

| File | Purpose |
|---|---|
| `original.py` | Original design, preserved with its problems for study |
| `solid.py` | Payment, inventory, notification, repository, and order abstractions and implementations |
| `main.py` | Wires the redesigned components and runs the example |
| `tests/test_order_service.py` | Standard-library tests for the redesigned flow |

From the repository root:

```bash
python3 SOLID_Order_Management/main.py
```

Expected output:

```text
UPI payment successful: 100000
Inventory updated
Order saved into MySQL
Order confirmation sent to Irfan
Order placed successfully
```

To try the original independently, run from the `SOLID_Order_Management` directory:

```python
from original import Customer, Product, OrderManager

customer = Customer("Irfan", "UPI")
product = Product("Laptop", 50000, 10)
print(OrderManager().create_order(customer, product, 2))
```

Run the tests from the repository root:

```bash
cd SOLID_Order_Management
python3 -m unittest discover -s tests -v
```

## Evaluate the original design

`OrderManager.create_order` checks stock, calculates the amount, selects a payment branch, reduces stock, saves the order, and prints an email confirmation. It creates `MySQLDatabase` itself. Its database and payment operations are only print statements.

| Principle | Evaluation of original | Evidence |
|---|---|---|
| SRP | Violated | One class coordinates and implements payment, inventory, persistence, and notification behavior. |
| OCP | Violated for payment methods | A new payment type requires another branch in `OrderManager`. |
| LSP | Needs review | The example has no payment subtype hierarchy or contract to evaluate. |
| ISP | Needs review | There are no interfaces that show whether clients must depend on unrelated operations. |
| DIP | Violated | The high-level manager constructs the concrete `MySQLDatabase` itself. |

The original is deliberately unsafe: an unrecognized payment type still leads to a successful order, and a negative quantity can increase stock. Do not copy it into a real application. LSP and ISP cannot be conclusively judged without evidence of the relevant contracts and interfaces.

## Redesign, step by step

1. **Payment:** `PaymentMethod` defines `pay(amount)`. `UPIPayment`, `CardPayment`, and `PayPalPayment` implement the same simulated contract. The caller chooses an implementation instead of the order service branching on a payment type.
2. **Inventory:** `InventoryService` checks and reduces stock. `Inventory` describes the two operations the order service needs.
3. **Notification:** `NotificationService` prints a confirmation. `OrderNotifier` describes the single operation needed by checkout.
4. **Repository:** `OrderRepository` defines `save(order)`; `MySQLOrderRepository` demonstrates a replaceable implementation but only prints a message.
5. **Order:** `OrderService` receives its collaborators through its constructor. It validates a positive integer quantity, checks stock, calculates the amount, requests payment, reduces stock, saves the order, and requests a confirmation, in that order. Insufficient stock stops checkout. Exceptions propagate instead of being reported as success.
6. **Composition:** `main.py` selects the UPI payment and concrete services. Change `UPIPayment()` to `CardPayment()` or `PayPalPayment()` (and its import) to try another method without editing `OrderService`.

The protocols for inventory and notification specify the operations used by checkout; a replacement need not inherit from them explicitly. The payment and repository abstract base classes define explicit contracts. There is no separate `PaymentService` or `Database` abstraction here: payment is represented directly by `PaymentMethod`, and the repository is the persistence boundary. These choices keep the workshop focused rather than introducing layers with no additional behavior.

## SOLID in the redesign

| Principle | Demonstration | Qualification |
|---|---|---|
| SRP | Payment, inventory, notification, persistence, and order orchestration have separate responsibilities. | `OrderService` still coordinates the checkout workflow. |
| OCP | A new `PaymentMethod` implementation can be injected without modifying `OrderService`. | This is extensibility for payment methods, not a guarantee that every future change is closed to modification. |
| LSP | Each included payment implementation accepts an amount and reports simulated success. | Matching method signatures alone cannot prove substitutability; behavioral contracts and tests matter. |
| ISP | Checkout depends on focused payment, inventory, notification, and repository interfaces. | Interfaces should evolve with their clients' actual needs. |
| DIP | The order service receives collaborators and declares abstract or protocol-based dependencies. | Constructor injection supports DIP; injection alone does not automatically establish it. |

The tests exercise the sample output, interchangeable payment implementations, order contents and execution order, insufficient stock, invalid quantities, and a payment failure.

## Production considerations

The implementations simulate success and do not process money, persist orders, or send messages. The stock check and reduction are not atomic; concurrent orders can oversell. A failure after payment can leave payment, stock, and order state inconsistent, and a notification failure can occur after an order is saved. There is no rollback, refund, or retry mechanism. A real system needs stock reservation, transaction and compensation strategies, payment failure handling, idempotency, durable persistence, reliable notifications, authentication, and appropriate security controls. Monetary values also need an appropriate currency-aware representation, rather than relying on these sample integers.
