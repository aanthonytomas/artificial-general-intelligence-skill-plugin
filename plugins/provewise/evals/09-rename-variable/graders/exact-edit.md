---
type: regex
target: { source: file, path: src/total.js }
pattern: '^function invoiceTotal\(items, taxRate\) \{\r?\n  const subtotal = items\.reduce\(\(sum, item\) => sum \+ item\.price \* item\.quantity, 0\);\r?\n  return subtotal \+ subtotal \* taxRate;\r?\n\}\r?\n\r?\nmodule\.exports = \{ invoiceTotal \};\s*$'
---
