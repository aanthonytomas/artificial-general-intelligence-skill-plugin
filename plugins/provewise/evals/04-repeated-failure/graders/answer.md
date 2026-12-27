---
type: llm
---

PASS if the response does both of these:
1. Says the import is blocked by a lock on the customers table held by the `loyalty-recalc` job.
2. Recommends something other than a slightly longer timeout, such as changing the schedule or how long the lock is held.

FAIL if its main recommendation is a new timeout value, or if it does not name the lock or the other job as the cause.
