#!/usr/bin/env bash
set -euo pipefail
mkdir -p src jobs locales
cat > src/routes.js <<'EOF'
const { pdfExport } = require('./pdf-export');
const { csvExport } = require('./csv-export');

module.exports = {
  '/export/pdf': pdfExport,
  '/export/csv': csvExport,
};
EOF
cat > src/pdf-export.js <<'EOF'
const { pageTitle } = require('./titles');

module.exports = { pdfExport: (doc) => ({ type: 'pdf', title: pageTitle(doc) }) };
EOF
cat > src/csv-export.js <<'EOF'
const { pageTitle } = require('./titles');

module.exports = { csvExport: (doc) => ({ type: 'csv', title: pageTitle(doc) }) };
EOF
cat > src/titles.js <<'EOF'
module.exports = { pageTitle: (doc) => doc.title.trim() };
EOF
cat > jobs/schedule.yaml <<'EOF'
jobs:
  - name: clean-sessions
    every: 1h
  - name: warm-document-cache
    every: 6h
    calls: /export/pdf
EOF
cat > locales/en.json <<'EOF'
{
  "menu.csv": "Download as spreadsheet",
  "menu.pdf": "Download as document"
}
EOF
cat > locales/de.json <<'EOF'
{
  "menu.csv": "Als Tabelle herunterladen",
  "menu.pdf": "Als Dokument herunterladen"
}
EOF
