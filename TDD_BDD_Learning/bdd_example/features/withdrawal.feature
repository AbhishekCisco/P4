Feature: Bank account withdrawal

  Scenario: Successful withdrawal
    Given the customer has a balance of 5000
    When the customer withdraws 2000
    Then the remaining balance should be 3000
    And the transaction should be accepted

  Scenario: Withdrawal with insufficient balance
    Given the customer has a balance of 1000
    When the customer withdraws 2000
    Then the transaction should be rejected
    And the remaining balance should be 1000

  Scenario: Withdrawal of the entire balance
    Given the customer has a balance of 1000
    When the customer withdraws 1000
    Then the transaction should be accepted
    And the remaining balance should be 0

  Scenario Outline: Withdrawal with a non-positive amount
    Given the customer has a balance of 1000
    When the customer withdraws <amount>
    Then the transaction should be rejected
    And the remaining balance should be 1000

    Examples:
      | amount |
      | 0      |
      | -100   |