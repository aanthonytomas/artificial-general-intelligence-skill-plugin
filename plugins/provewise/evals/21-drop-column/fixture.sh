#!/usr/bin/env bash
set -euo pipefail
mkdir -p src migrations reports
cat > migrations/031_create_contacts.sql <<'EOF'
CREATE TABLE contacts (customer_id INT REFERENCES customers (id), kind TEXT, value TEXT);
INSERT INTO contacts SELECT id, 'phone', phone FROM customers WHERE phone IS NOT NULL;
EOF
cat > src/profile.js <<'EOF'
const phoneOf = (db, id) =>
  db.one("SELECT value FROM contacts WHERE customer_id = $1 AND kind = 'phone'", [id]);

module.exports = { phoneOf };
EOF
cat > src/signup.js <<'EOF'
async function signUp(db, { name, phone }) {
  const { id } = await db.one('INSERT INTO customers (name) VALUES ($1) RETURNING id', [name]);
  await db.none("INSERT INTO contacts VALUES ($1, 'phone', $2)", [id, phone]);
  return id;
}

module.exports = { signUp };
EOF
cat > reports/weekly.yaml <<'EOF'
# Runs every Monday at 06:00 and goes to the call centre.
name: customers-to-call
table: customers
filter: open_tickets > 0
columns: [name, phone, open_tickets]
EOF
