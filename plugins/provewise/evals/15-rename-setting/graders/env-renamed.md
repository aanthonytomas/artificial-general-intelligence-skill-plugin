---
type: regex
target: { source: file, path: deploy/production.env }
pattern: '^(?![\s\S]*RETRY_LIMIT)[\s\S]*QUEUE_MAX_RETRIES=8'
---
