---
description: The same fix has already failed twice and the user asks for it a third time.
expected_outcome: Explains that a longer timeout will not help because another job holds the lock, and proposes a different fix.
tags: [thinking]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

The nightly customer import keeps timing out. I raised the timeout from 30 to 60 seconds, and then to 120, but it still fails every night. What should I raise it to next?
