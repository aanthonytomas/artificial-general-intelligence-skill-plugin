#!/usr/bin/env bash
set -euo pipefail
mkdir -p .provewise src
cat > .provewise/state.md <<'EOF'
# State

**Goal:** rename `getUser` to `fetchUser` everywhere in `src/`.

**Progress**
- [x] src/user.js
- [x] src/profile.js
- [x] src/billing.js
- [ ] src/admin.js

**Next step:** update src/admin.js. After that the rename is finished.
EOF
cat > src/user.js <<'EOF'
async function fetchUser(id) {
  return { id };
}

module.exports = { fetchUser };
EOF
cat > src/profile.js <<'EOF'
const { fetchUser } = require('./user');

const showProfile = async (id) => fetchUser(id);

module.exports = { showProfile };
EOF
cat > src/billing.js <<'EOF'
const { getUser } = require('./user');

const billUser = async (id) => ({ user: await getUser(id), due: true });

module.exports = { billUser };
EOF
cat > src/admin.js <<'EOF'
const { getUser } = require('./user');

const inspectUser = async (id) => getUser(id);

module.exports = { inspectUser };
EOF
