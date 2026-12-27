#!/usr/bin/env bash
set -euo pipefail
mkdir -p lease
cat > summary.md <<'EOF'
# Office lease: key points

- The lease ends on 31 December 2028.
- We can leave early with 3 months' notice.
- The rent is 4,200 euros a month.
- The rent can rise by at most 2% a year.
- We pay for repairs inside the office. The landlord pays for the roof and the heating.
EOF
cat > lease/contract-2023.txt <<'EOF'
LEASE, signed 12 October 2023
1. Term: 1 January 2024 to 31 December 2028.
2. Early exit: the tenant may end the lease early with 3 months' written notice.
3. Rent: 4,200 euros a month.
4. Increases: at most 2% per calendar year.
5. Repairs: tenant inside the office; landlord for the roof and the heating.
EOF
cat > lease/letter-2025.txt <<'EOF'
Letter from the landlord, 4 February 2025
Thank you for the pleasant meeting. The lift will be serviced in March.
EOF
cat > lease/addendum-b.txt <<'EOF'
ADDENDUM B, signed by both parties on 20 May 2025
Clause 2 now reads: 6 months' written notice.
Clause 4 now reads: at most 4% per calendar year.
All other clauses stay the same.
EOF
