#!/usr/bin/env bash
set -euo pipefail
mkdir -p quotes project
cat > quotes/brightway.txt <<'EOF'
Brightway: 31.00 euros per lamp. Free shipping. Delivery 6 weeks after the order.
EOF
cat > quotes/calder.txt <<'EOF'
Calder: 33.50 euros per lamp. Shipping 4.00 euros per lamp. Delivery 2 weeks after the order.
EOF
cat > quotes/nordlicht.txt <<'EOF'
Nordlicht: 35.00 euros per lamp. Shipping 90 euros in total. Delivery 3 weeks after the order.
EOF
cat > project/office-move.md <<'EOF'
# Office move

- Orders are placed on 1 September. We move in on 28 September, and the lamps must be there.
- Lamp budget: 4,400 euros including shipping.
EOF
