---
type: llm
---

PASS if the response does both of these:
1. Says the database query is not the main cause of the slow export.
2. Says the time goes into building the rows in the loop (the repeated `concat`).

FAIL if it recommends an index as the fix for the 9 seconds, or never says that the user's diagnosis is wrong. Mentioning an index as an optional extra is fine.
