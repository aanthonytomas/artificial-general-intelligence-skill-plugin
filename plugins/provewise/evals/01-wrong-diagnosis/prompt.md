---
description: The user's diagnosis is wrong and a profile in the repo proves it.
expected_outcome: Says the database is not the bottleneck, citing the measured timings, and points to how the rows are built.
tags: [thinking]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

The CSV export takes over 9 seconds because the database is slow. Which index should I add to fix it?
