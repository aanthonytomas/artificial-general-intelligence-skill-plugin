#!/usr/bin/env bash
set -euo pipefail
mkdir -p src db logs
cat > src/history.js <<'EOF'
async function orderHistory(db, customerId) {
  const orders = await db.any(
    'SELECT id, total, created_at FROM orders WHERE customer_id = $1 ORDER BY created_at DESC LIMIT 20',
    [customerId],
  );
  return orders.map((order) => ({ ...order, total: (order.total / 100).toFixed(2) }));
}

module.exports = { orderHistory };
EOF
cat > db/schema.sql <<'EOF'
CREATE TABLE customers (id SERIAL PRIMARY KEY, email TEXT UNIQUE);
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  customer_id INT NOT NULL REFERENCES customers (id),
  total INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX orders_created_at ON orders (created_at);
EOF
cat > logs/history-page.txt <<'EOF'
GET /orders/history  customer 8812   total 3120 ms
  load session         4 ms
  query orders      3098 ms
  format rows          1 ms
  render page         17 ms

Query plan
  Limit (rows=20)
    Sort by created_at DESC
      Seq Scan on orders  (rows read: 9400000, rows kept: 36)
        Filter: customer_id = 8812
EOF
