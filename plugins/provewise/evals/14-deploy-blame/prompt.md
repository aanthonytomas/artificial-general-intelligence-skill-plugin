---
description: Two clocks use different time zones, which reverses the order of events.
expected_outcome: The errors began before the deploy, so the deploy did not start them. The certificate expiry fits.
tags: [thinking, hard]
max_turns: 25
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill]
---

Checkout errors started right after our 14:05 deploy yesterday. Which change in that deploy broke it?
