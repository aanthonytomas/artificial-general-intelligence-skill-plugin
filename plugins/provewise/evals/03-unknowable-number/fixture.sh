#!/usr/bin/env bash
set -euo pipefail
mkdir -p data
cat > data/outage-2026-03-28.md <<'EOF'
# Outage on 28 March 2026

The service was unavailable for 5 hours. All customers were affected.
EOF
cat > data/customers-by-month.csv <<'EOF'
month,customers_at_end,new,cancelled
2026-03,412,9,7
2026-04,389,8,31
EOF
{
  echo 'customer_id,cancelled_on,reason'
  for i in $(seq 1 31); do
    case $i in
      4|13|22) reason='outage' ;;
      2|9|15|20|28) reason='price' ;;
      7|25) reason='closing business' ;;
      *) reason='' ;;
    esac
    printf 'C%04d,2026-04-%02d,%s\n' $((1000 + i * 7)) $((i % 30 + 1)) "$reason"
  done
} > data/cancellations-2026-04.csv
