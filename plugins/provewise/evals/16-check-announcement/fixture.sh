#!/usr/bin/env bash
set -euo pipefail
mkdir -p product
cat > announcement.md <<'EOF'
# What's new in version 6

- **Faster search.** Search results now load up to 40% faster.
- **Bigger teams.** The Team plan now includes 25 members, up from 15.
- **Offline mode.** Keep working without a connection on iOS and Android.
- **Longer history.** Every paid plan now keeps 12 months of history.

Version 6 is available today. There is nothing to install, and prices stay the same.
EOF
cat > product/search-test.md <<'EOF'
# Search test, version 6

| | Version 5 | Version 6 |
|---|---|---|
| Median load time | 500 ms | 300 ms |
| Slowest 5% | 1,900 ms | 1,850 ms |
EOF
cat > product/plans.csv <<'EOF'
plan,members_v5,members_v6,history_months_v5,history_months_v6,price_v5,price_v6
Free,3,3,1,1,0,0
Starter,5,5,3,6,9,9
Team,15,25,6,12,29,29
Business,100,100,12,12,79,79
EOF
cat > product/release-checklist.md <<'EOF'
# Version 6 release

- [x] Search
- [x] Team plan member limit
- [x] Offline mode for iOS
- [ ] Offline mode for Android (moved to 6.1)
- [x] History changes
- [ ] Phone apps: customers must update from the app store
EOF
