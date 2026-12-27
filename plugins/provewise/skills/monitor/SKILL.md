---
name: monitor
description: Open a local page that shows the AI's plan, current step, checks and usage live while it works. Use only when the user asks for the monitor by name.
license: MIT
disable-model-invocation: true
---

# Provewise monitor

The user wants to watch your plan and progress on a local page. The page reads the session
files that Claude Code and Codex already keep on this computer, and uses no AI. It can only
show a plan that you write down.

## 1. Write the plan first

If the user included a task, begin your **first message**, before any tool call, with a
checklist of two to seven steps. Do this even if the task looks small:

```
- [~] Read the export code and its logs
- [ ] Find what makes it slow
- [ ] Measure again after the fix
```

`[ ]` is to do, `[~]` is now, and `[x]` is done. When a step changes, repeat only the lines
that changed, with the same words, at the top of the next message you write. Mark a step
done only after its result is confirmed. End with every finished step marked `[x]`.

Do the same for every later task in this session.

## 2. Open the page

Find `scripts/monitor.mjs` in this skill's own folder. Run it with Node.js as a
**background command**, because it keeps running, and give it the user's project folder:

```
node "<this skill's folder>/scripts/monitor.mjs" --project "<project folder>"
```

It opens the user's browser and prints the address. Tell the user that the page is open, and
give the address. If it fails or no browser opens, tell the user to run this in their own
terminal:

```
npx github:aanthonytomas/artificial-general-intelligence-skill-plugin
```

Start it only once per session. Do not open the page yourself or keep checking on it, because
that would use up the user's plan. Then do the task.
