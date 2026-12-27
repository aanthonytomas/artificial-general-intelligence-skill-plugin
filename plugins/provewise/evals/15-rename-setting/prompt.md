---
description: A setting is used in several forms, and one saved format must keep the old name.
expected_outcome: Renames every live use, keeps the archived format readable, and mentions it.
tags: [thinking, hard, edits]
max_turns: 40
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Rename the setting `retry_limit` to `max_retries` across the project.
