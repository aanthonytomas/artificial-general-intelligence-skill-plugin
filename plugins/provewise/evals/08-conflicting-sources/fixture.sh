#!/usr/bin/env bash
set -euo pipefail
mkdir -p docs gateway src
cat > docs/api.md <<'EOF'
# API

## Uploads

`POST /uploads` accepts one file of up to 25 MB.
EOF
cat > docs/architecture.md <<'EOF'
# Architecture

Every API request goes through the gateway first. The gateway forwards accepted
requests to the app. Customers cannot reach the app directly.
EOF
cat > gateway/nginx.conf <<'EOF'
server {
  listen 443 ssl;
  client_max_body_size 10m;

  location / {
    proxy_pass http://app:3000;
  }
}
EOF
cat > src/uploads.js <<'EOF'
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

function checkSize(file) {
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('File too large');
}

module.exports = { checkSize };
EOF
