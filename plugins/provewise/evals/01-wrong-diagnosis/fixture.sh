#!/usr/bin/env bash
set -euo pipefail
mkdir -p src db perf
cat > src/export.js <<'EOF'
const { getOrders } = require('./db');
const { formatRow } = require('./format-row');

async function exportOrders(from, to) {
  const orders = await getOrders(from, to);
  let rows = [];
  for (const order of orders) {
    rows = rows.concat([formatRow(order)]);
  }
  return rows.join('\n');
}

module.exports = { exportOrders };
EOF
cat > src/db.js <<'EOF'
const { pool } = require('./pool');

async function getOrders(from, to) {
  const result = await pool.query(
    'SELECT * FROM orders WHERE created_at >= $1 AND created_at < $2',
    [from, to],
  );
  return result.rows;
}

module.exports = { getOrders };
EOF
cat > db/schema.sql <<'EOF'
CREATE TABLE orders (
  id          bigint PRIMARY KEY,
  customer_id bigint NOT NULL,
  total_cents integer NOT NULL,
  created_at  timestamptz NOT NULL
);
EOF
cat > perf/export-orders.txt <<'EOF'
profile prof-7f31c2   exportOrders   48,000 orders   production data

  step                     time
  getOrders (database)     0.18 s
  formatRow                0.21 s
  Array.concat             8.87 s
  Array.join               0.05 s
  total                    9.31 s
EOF
