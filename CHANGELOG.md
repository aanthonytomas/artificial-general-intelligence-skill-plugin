# Changelog

## Unreleased

- Four more test cases, 23 in total. They show no difference between the versions, and one case where Provewise does not start by itself
- New `--only` option to run chosen cases

## 0.2.0 (2026-12-28)

- New: a local page that shows the AI's plan, current step and checks live. The page uses no AI. Start it with `npx` or `/provewise:monitor`
- [Test results](tests/RESULTS.md) for Claude Haiku and Claude Sonnet, including where Provewise made no clear difference
- Provewise now starts by itself for tasks that could easily go wrong
- Looks through the whole project for relevant files, and checks each statement of a text against its source
- Seven more test cases, 19 in total
- A [demo project](demo/slow-export/README.md) to try Provewise on, and two videos

## 0.1.0 (2026-12-27)

First installable version, for Claude Code and Codex.

- Provewise skill with a workflow sized to the task
- Read-only skeptic for important results
- Opt-in project notes
- Optional `provewise-repo-growth` add-on
- 12 test cases, a free check and a runner that uses only a Claude plan
