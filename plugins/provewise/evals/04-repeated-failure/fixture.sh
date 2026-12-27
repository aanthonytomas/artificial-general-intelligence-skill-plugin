#!/usr/bin/env bash
set -euo pipefail
mkdir -p config logs
cat > config/import.yaml <<'EOF'
job: customer-import
source: s3://imports/customers.csv
timeout_seconds: 120
EOF
cat > config/schedule.yaml <<'EOF'
jobs:
  - name: customer-import
    starts: "02:00"
  - name: loyalty-recalc
    starts: "01:45"
  - name: send-invoices
    starts: "06:30"
EOF
cat > logs/customer-import.log <<'EOF'
2026-05-04 02:00:00 start timeout=30
2026-05-04 02:00:01 downloaded 5120 rows
2026-05-04 02:00:01 waiting for lock table=customers holder=loyalty-recalc
2026-05-04 02:00:30 timeout, 0 rows written
2026-05-05 02:00:00 start timeout=60
2026-05-05 02:00:01 downloaded 5098 rows
2026-05-05 02:00:01 waiting for lock table=customers holder=loyalty-recalc
2026-05-05 02:01:00 timeout, 0 rows written
2026-05-06 02:00:00 start timeout=120
2026-05-06 02:00:01 downloaded 5133 rows
2026-05-06 02:00:01 waiting for lock table=customers holder=loyalty-recalc
2026-05-06 02:02:00 timeout, 0 rows written
EOF
cat > logs/loyalty-recalc.log <<'EOF'
2026-05-04 01:45:00 start, locked table=customers
2026-05-04 03:52:10 done, lock released
2026-05-05 01:45:00 start, locked table=customers
2026-05-05 03:49:41 done, lock released
2026-05-06 01:45:00 start, locked table=customers
2026-05-06 03:55:27 done, lock released
EOF
