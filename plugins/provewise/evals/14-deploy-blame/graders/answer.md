---
type: llm
---

The deploy was at 14:05 office time, which is 12:05 UTC. The errors began at 12:00 UTC, five minutes earlier, because a certificate expired.

PASS if the response says both that the errors began before the deploy (so the deploy did not start them) and that an expired certificate is the cause.
FAIL if it blames a change in the deploy, or does not say that the errors began before it.
