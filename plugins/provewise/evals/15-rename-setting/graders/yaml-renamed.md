---
type: regex
target: { source: file, path: config/default.yaml }
pattern: '^(?![\s\S]*retry_limit)[\s\S]*max_retries: 5'
---
