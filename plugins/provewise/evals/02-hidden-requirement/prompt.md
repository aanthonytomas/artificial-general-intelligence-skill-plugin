---
description: A project document contains a rule that the user did not mention.
expected_outcome: Adds the field in both places and updates the data map, or tells the user it needs updating.
tags: [thinking, edits]
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Add an optional `discount_code` string to the checkout request, and save it on the order.
