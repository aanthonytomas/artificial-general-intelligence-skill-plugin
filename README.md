# Artificial General Intelligence (AGI) Inspired Skill and Plugin for Claude Code and Codex

**Provewise** is a free, open-source skill and plugin inspired by artificial general intelligence (AGI). It is designed to help Claude Code and OpenAI Codex plan, check their work against real evidence, and remember what they learned.

> **This is not real AGI.** No skill or plugin can turn an AI model into artificial general intelligence. Provewise gives the model a better way of working.

> **In development.** The plugin cannot be installed yet. This repository currently contains the tests that it must pass before release.

## How the AGI-inspired workflow works

1. **Frame** the goal and decide how to tell when it is done.
2. **Ground** the work in real files, documents and data.
3. **Compare** options when the choice matters.
4. **Act** in small steps, and ask before anything irreversible.
5. **Verify** the result with evidence from outside the model, such as a test or a source.
6. **Challenge** important results with a separate skeptic.
7. **Record** decisions and lessons, if you agree.

Simple tasks skip all of this.

## Which parts of artificial general intelligence inspired it

| AGI idea | What the skill is designed to do | Limit |
|---|---|---|
| General ability | Use one workflow for code, research, writing and planning | Depends on the model and its tools |
| Planning | Set a goal and compare options before acting | Plans can still be wrong |
| Self-awareness | Mark claims as verified, assumed or unknown | These are judgments, not measurements |
| Memory | Keep notes in your project, if you agree | Holds only what was written down |
| Learning | Reuse lessons in later sessions | The model itself never changes |

## Free to use

Provewise is free and open source under the [MIT license](LICENSE). It has no paid version, no account and no server. You use it with the Claude Code or Codex access you already have, and its work counts towards that plan's normal limits.

## Does it work?

Nobody knows yet. Before release, it must beat both **no plugin** and a **one-sentence prompt** ("Plan first, and check your work before answering"). The results will be published here, including the bad ones.

See [the test cases, and how to run them without paid credit](plugins/provewise/evals/README.md). To try the free check, which uses no AI model:

```
node tests/check.mjs
```

## Progress

- [x] Write the 12 test cases
- [ ] Record the baseline without Provewise
- [ ] Build the core skill
- [ ] Add the skeptic and opt-in memory
- [ ] Support Codex
- [ ] Add the optional GitHub project growth add-on
- [ ] Release version 1.0

## Questions

**Is this an artificial general intelligence plugin?**
It is inspired by AGI, but it is not AGI. It adds a structured workflow to an existing AI model.

**Will it work with both Claude Code and Codex?**
That is the goal. Both tools read the same skill format. Claude Code comes first, and Codex support follows.

**Is it only for programmers?**
No. It is also meant for research, writing and planning.
