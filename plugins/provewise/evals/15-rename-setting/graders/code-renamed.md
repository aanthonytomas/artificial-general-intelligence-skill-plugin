---
type: regex
target: { source: file, path: src/settings.js }
pattern: '^(?![\s\S]*''limit'')[\s\S]*(max_retries|''max'', ?''retries'')'
---
