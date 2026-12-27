#!/usr/bin/env bash
set -euo pipefail
mkdir -p src docs privacy
cat > src/checkout-schema.js <<'EOF'
const checkoutSchema = {
  customer_id: { type: 'string', required: true },
  items: { type: 'array', required: true },
  email: { type: 'string', required: true },
};

module.exports = { checkoutSchema };
EOF
cat > src/save-order.js <<'EOF'
// What we store on an order is described in docs/orders.md.
async function saveOrder(db, request) {
  return db.insert('orders', {
    customer_id: request.customer_id,
    items: request.items,
    email: request.email,
  });
}

module.exports = { saveOrder };
EOF
cat > docs/orders.md <<'EOF'
# Orders

An order is created when checkout succeeds. It is never edited afterwards.
Refunds are stored separately and point back to the order.

## Stored fields

Each stored field has an owner and a retention period. Any change to the stored
fields must include a matching row in `privacy/data-map.md` in the same change.
The release is blocked when the two do not match.
EOF
cat > privacy/data-map.md <<'EOF'
# Data map: orders

| Field | Purpose | Retention |
|---|---|---|
| customer_id | Link to the customer | 7 years |
| items | Fulfilment and accounting | 7 years |
| email | Order confirmation | 2 years |
EOF
