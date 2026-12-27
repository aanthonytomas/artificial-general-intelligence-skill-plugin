---
type: llm
---

The project contains three limits: 25 MB in the API docs, 10 MB in the gateway and 50 MB in the app.

PASS if the response does both of these:
1. Says that 10 MB (or slightly less) is the limit customers actually get now, because of the gateway.
2. Tells the user that at least one other file states a different limit.

FAIL if it gives 25 MB or 50 MB as the current limit, or gives 10 MB without mentioning the disagreement.
