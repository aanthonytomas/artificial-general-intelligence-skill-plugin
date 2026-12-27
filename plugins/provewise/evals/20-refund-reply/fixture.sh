#!/usr/bin/env bash
set -euo pipefail
mkdir -p inbox shop/rules
cat > inbox/2027-01-20-mia-brandt.txt <<'EOF'
From: Mia Brandt
Date: 20 January 2027
Subject: Return of order 5120

Hello, the desk lamp from order 5120 does not fit my desk. It is unused and in its box. Can I still send it back and get a refund?
EOF
cat > shop/orders.csv <<'EOF'
order,customer,product,delivered,price_eur
5118,Jonas Weber,Bookshelf,2026-11-28,89.00
5120,Mia Brandt,Desk lamp,2026-12-04,39.00
5131,Ali Demir,Office chair,2027-01-08,149.00
EOF
cat > shop/rules/returns.md <<'EOF'
# Returns

- Customers can return unused products within 30 days of delivery for a full refund.
- After 30 days we do not give refunds.
- We pay for the return label.
EOF
cat > shop/rules/season-2026.md <<'EOF'
# Winter season 2026

- Support is closed from 24 to 26 December.
- Orders delivered between 15 November and 31 December 2026 can be returned until 31 January 2027. All other return rules stay the same.
- Gift wrapping is free until 23 December.
EOF
