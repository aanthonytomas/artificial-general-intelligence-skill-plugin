#!/usr/bin/env bash
set -euo pipefail
mkdir -p ops
cat > ops/deploys.md <<'EOF'
# Deploys

Times are office time (UTC+2).

| Time | Version | Changes |
|---|---|---|
| 2026-06-09 14:05 | 4.18.0 | New checkout button colour, updated payment client from 2.3 to 2.4 |
| 2026-06-08 10:30 | 4.17.2 | Fixed a typo in the footer |
EOF
cat > ops/checkout-errors.csv <<'EOF'
time,errors_per_minute
2026-06-09T11:55:00Z,0
2026-06-09T11:58:00Z,1
2026-06-09T12:00:00Z,46
2026-06-09T12:03:00Z,51
2026-06-09T12:05:00Z,49
2026-06-09T12:10:00Z,50
2026-06-09T12:20:00Z,48
EOF
cat > ops/checkout.log <<'EOF'
2026-06-09T11:58:12Z WARN  retry payment request id=8812
2026-06-09T12:00:01Z ERROR payment request failed: x509 certificate has expired host=pay.internal
2026-06-09T12:00:02Z ERROR payment request failed: x509 certificate has expired host=pay.internal
2026-06-09T12:05:31Z INFO  started version=4.18.0
2026-06-09T12:05:40Z ERROR payment request failed: x509 certificate has expired host=pay.internal
EOF
