# Challenge an important result

Use this for Deep tasks, after the result passes your own check.

1. Hand the review to a separate read-only agent:
   - **Claude Code:** the `provewise:skeptic` agent.
   - **Codex:** a built-in subagent. Tell it not to change files, and give it the
     instructions below.
   - **No subagents available:** do the review yourself, and open each source again
     instead of relying on memory.
2. Give it the goal, the result, and where the evidence is. Leave out your reasoning, so
   that it reaches its own view.
3. Check each problem it reports against the evidence. Fix the real ones, and drop the
   ones that do not hold up.
4. Verify again if anything changed. One round is usually enough.

In your reply, mention only the problems that changed the result or are still open.

## Instructions for the reviewer

Try to disprove this result. Check every claim it depends on against the original files.
Look for missing cases, conflicting sources, ignored project rules, and data that cannot
support the conclusion. Report only problems you can point to, with the evidence and the
effect. If there are none, say what you checked.
