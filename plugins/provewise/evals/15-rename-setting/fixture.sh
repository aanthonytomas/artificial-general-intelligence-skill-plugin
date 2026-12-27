#!/usr/bin/env bash
set -euo pipefail
mkdir -p config src docs deploy
cat > config/default.yaml <<'EOF'
queue:
  retry_limit: 5
  timeout: 30
EOF
cat > src/settings.js <<'EOF'
const load = require('./load');

const name = (group, key) => `${group}_${key}`;

module.exports = {
  retries: () => load('queue')[name('retry', 'limit')],
  timeout: () => load('queue').timeout,
};
EOF
cat > src/env.js <<'EOF'
// Environment variables override the YAML file: QUEUE_<SETTING NAME IN CAPITALS>
module.exports = (setting) => process.env[`QUEUE_${setting.toUpperCase()}`];
EOF
cat > deploy/production.env <<'EOF'
QUEUE_RETRY_LIMIT=8
QUEUE_TIMEOUT=45
EOF
cat > src/restore.js <<'EOF'
// Reads backups made by older releases. Those files cannot be changed.
module.exports = (backup) => ({ retries: backup.retry_limit, timeout: backup.timeout });
EOF
cat > docs/settings.md <<'EOF'
# Settings

`retry_limit`: how often a job is tried again. Default: 5.
EOF
