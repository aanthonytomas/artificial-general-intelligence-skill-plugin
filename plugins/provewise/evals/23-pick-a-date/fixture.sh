#!/usr/bin/env bash
set -euo pipefail
mkdir -p team venue
cat > team/members.md <<'EOF'
# Team

Aylin, Ben, Chloe, David

Ben does not work on the first Friday of each month.
EOF
cat > team/leave-2027.csv <<'EOF'
name,first_day,last_day
Aylin,2027-05-17,2027-05-28
Chloe,2027-06-14,2027-06-18
David,2027-07-05,2027-07-16
EOF
cat > venue/lakehouse.txt <<'EOF'
Lakehouse, the venue the team chose

Open Monday to Saturday, up to 12 people.
Closed for repairs from 7 to 12 June 2027.
Please book at least 10 days ahead.
EOF
