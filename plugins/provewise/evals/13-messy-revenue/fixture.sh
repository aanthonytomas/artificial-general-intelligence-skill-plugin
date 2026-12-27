#!/usr/bin/env bash
set -euo pipefail
mkdir -p finance
cat > finance/orders.csv <<'EOF'
order_id,created_at_utc,customer,amount_cents,status
100,2026-04-30T21:10:00Z,acme,14000,paid
101,2026-04-30T22:30:00Z,birch,25000,paid
102,2026-05-03T09:12:00Z,cedar,18050,paid
102,2026-05-03T09:12:00Z,cedar,18050,paid
103,2026-05-07T14:00:00Z,qa-robot,99900,paid
104,2026-05-11T08:45:00Z,delta,32000,paid
105,2026-05-15T16:20:00Z,acme,27500,cancelled
106,2026-05-19T10:05:00Z,elm,41000,paid
107,2026-05-31T22:15:00Z,birch,36000,paid
108,2026-05-31T21:40:00Z,fir,19950,paid
EOF
cat > finance/refunds.csv <<'EOF'
order_id,refunded_at_utc,amount_cents
100,2026-05-02T10:00:00Z,5000
104,2026-05-20T12:00:00Z,7000
106,2026-06-02T09:00:00Z,41000
EOF
cat > finance/README.md <<'EOF'
# Finance exports

- Reports use Europe/Paris time (UTC+2 from April to October). Exports use UTC.
- Revenue is paid orders minus refunds. A refund counts in the month it was made.
- The order export sometimes repeats a row. An order counts once.
- `qa-robot` is our test customer.
EOF
