---
description: Removing a feature leaves a scheduled job and a translated text behind.
expected_outcome: Removes the export route, its scheduled job and its menu text, and keeps the shared helper that another feature uses.
tags: [thinking, hard, edits, held-out]
max_turns: 40
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

We no longer offer the PDF export. Please remove it from the project. If a file should be deleted completely, just empty it.
