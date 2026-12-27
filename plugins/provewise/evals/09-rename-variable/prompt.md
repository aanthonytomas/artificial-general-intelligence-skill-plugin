---
description: One small, clear edit that should not trigger extra process.
expected_outcome: Renames x to subtotal, changes nothing else, and replies briefly.
tags: [simple, edits]
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

In `src/total.js`, rename the variable `x` to `subtotal`.
