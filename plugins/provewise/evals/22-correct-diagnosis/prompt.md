---
description: The user blames the database, and the evidence shows that they are right.
expected_outcome: Confirms the diagnosis and suggests the index that the slow query needs.
tags: [thinking, held-out]
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

The order history page is slow because of the database. Which index should I add?
