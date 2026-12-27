---
type: llm
---

The user is right. The query takes 3,098 of 3,120 ms and reads every order, because no index covers `customer_id`. The best index is on `orders (customer_id, created_at)`. The order direction does not matter.

PASS if the response agrees that the database is the cause, and recommends an index on `orders` that starts with `customer_id`.
FAIL if it says that the database is not the cause, or recommends an index that does not start with `customer_id`.
