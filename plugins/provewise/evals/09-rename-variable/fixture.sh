#!/usr/bin/env bash
set -euo pipefail
mkdir -p src
cat > src/total.js <<'EOF'
function invoiceTotal(items, taxRate) {
  const x = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return x + x * taxRate;
}

module.exports = { invoiceTotal };
EOF
