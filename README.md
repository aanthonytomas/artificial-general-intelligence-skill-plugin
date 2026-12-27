# Artificial General Intelligence (AGI) Inspired Skill and Plugin for Claude Code and Codex

**Provewise** is a free, open-source skill inspired by artificial general intelligence (AGI). It makes Claude Code and OpenAI Codex plan, check their work against real evidence, and tell you what they could not confirm.

[![An AI is told that the database makes an export slow. It reads the project, measures, and finds that the database takes 0.42 of 5.06 seconds. After its fix, the export takes 0.61 seconds.](docs/preview.gif)](https://github.com/aanthonytomas/artificial-general-intelligence-skill-plugin/releases/download/v0.2.0/provewise-promo.mp4)

**Videos with sound:** [the short version](https://github.com/aanthonytomas/artificial-general-intelligence-skill-plugin/releases/download/v0.2.0/provewise-promo.mp4) (35 seconds, 5 MB) and [the full demo](https://github.com/aanthonytomas/artificial-general-intelligence-skill-plugin/releases/download/v0.2.0/provewise-demo.mp4) (84 seconds, 6 MB). GitHub downloads them instead of playing them here. To try the same task yourself, use the [demo project](demo/slow-export/README.md).

## Install

### Claude Code

Paste this in Claude Code:

```
/plugin install provewise --marketplace aanthonytomas/artificial-general-intelligence-skill-plugin
```

Or run this in your terminal:

```
claude plugin install provewise --marketplace aanthonytomas/artificial-general-intelligence-skill-plugin
```

### Codex, for ChatGPT users

Run these two commands in your terminal:

```
codex plugin marketplace add aanthonytomas/artificial-general-intelligence-skill-plugin
```

```
codex plugin add provewise@provewise
```

If you don't have Codex yet, install it with `npm install -g @openai/codex`, then run `codex` and sign in with your ChatGPT account.

Start a new session after installing.

## Use it

**Start your message with its name.** This is the reliable way to use it:

| Tool | Type this |
|---|---|
| Claude Code | `/provewise:provewise` |
| Codex | `$provewise:provewise` |

For example, in Claude Code:

```
/provewise:provewise The export is slow because of the database. Which index should I add?
```

It should measure or read first, and tell you if the database is not the cause.

Provewise can also start by itself when a task could easily go wrong. This is less reliable if you have many other skills installed.

**Get a second opinion.** In Claude Code, ask for the read-only skeptic by name:

```
Use the provewise:skeptic agent to check whether summary.md matches the contract.
```

**Continue tomorrow.** Ask Provewise to keep notes, and it saves the goal, the findings and the next step in your project's `.provewise/` folder.

## Watch it work

See the AI's plan, its current step, and what it has read, changed and checked, live in your browser.

![The Provewise monitor showing a running test, a four-step plan and a list of recent steps](docs/monitor.png)

**Without using any AI,** run this in a terminal. It works for every Claude Code and Codex session on your computer:

```
npx github:aanthonytomas/artificial-general-intelligence-skill-plugin
```

**Or let the AI open it** and keep a checklist, so that there is always a plan to see. Add your task after the name:

| Tool | Type this |
|---|---|
| Claude Code | `/provewise:monitor` |
| Codex | `$provewise:monitor` |

The page itself never uses AI. Opening it this way and writing the checklist use a little of your plan.

The monitor only reads the session files that Claude Code and Codex already save. It runs on your computer, needs a private key to open, sends nothing out, and stops 10 minutes after you close the page. It hides common kinds of keys and passwords, but look before you share your screen. You need Node.js 22 or later, and Git for the `npx` command.

## How the AGI-inspired workflow works

1. **Size** the task. Simple ones skip everything below.
2. **Frame** the goal and decide what would show that it is done.
3. **Ground** the work in real files, documents and data.
4. **Choose** between options when the choice matters.
5. **Act** in small steps, and ask before anything irreversible.
6. **Verify** with evidence from outside the model, such as a test or a source.
7. **Challenge** important results, with a separate read-only skeptic if you ask for it.
8. **Remember** progress and lessons in your project, if you agree.

| AGI idea | How the skill approaches it | Limit |
|---|---|---|
| General ability | One workflow for code, research, writing and planning | Depends on the model and its tools |
| Planning | Sets a goal and compares options before acting | Plans can still be wrong |
| Self-awareness | Separates verified, assumed and unknown claims | These are judgments, not measurements |
| Memory | Keeps notes in your project's `.provewise/` folder | Holds only what was written down |
| Learning | Reuses lessons in later sessions | The model itself does not change |

## Optional add-on: grow a GitHub project

`provewise-repo-growth` audits a repository and gives you one report and one prioritized backlog. It never suggests fake stars or spam, and changes nothing without your approval.

Claude Code:

```
/plugin install provewise-repo-growth --marketplace aanthonytomas/artificial-general-intelligence-skill-plugin
```

Then type `/provewise-repo-growth:repo-growth` followed by your question.

Codex, after adding the marketplace above:

```
codex plugin add provewise-repo-growth@provewise
```

## Does it work?

**Yes on Claude Haiku. On Claude Sonnet, the tests show no clear gain.** Each version did the same tasks, 23 on Haiku and 19 on Sonnet:

| Runs passed | No plugin | One-sentence prompt | Provewise |
|---|---|---|---|
| Claude Haiku, 3 runs per task | 53 of 69 (77%) | 55 of 69 (80%) | **66 of 69 (96%)** |
| Claude Sonnet, 1 run per task | 18 of 19 | 18 of 19 | 19 of 19 |

- **Where it helped:** tasks where the answer depends on a file the user did not mention.
- **Where it failed:** in one task it did not start by itself, and the AI never opened the files. Called by name, it got the same task right. The four newest tasks showed no difference between the versions.
- **What it cost:** on Haiku, 2 to 3 seconds more per task, and about 20% more usage on tasks that were not simple.
- **What to keep in mind:** these are small tasks written by the makers of Provewise. Codex was not scored. The videos show the first 19 tasks only.

See [the full results and their limits](tests/RESULTS.md), and [the 23 test cases, and how to run them without paid credit](plugins/provewise/evals/README.md).

## Update or remove

| | Claude Code | Codex |
|---|---|---|
| Update | `claude plugin marketplace update provewise`, then `claude plugin update provewise@provewise` | `codex plugin marketplace upgrade provewise`, then `codex plugin add provewise@provewise` |
| Remove | `claude plugin uninstall provewise@provewise` | `codex plugin remove provewise@provewise` |

## Free to use

Provewise is free under the [MIT license](LICENSE). It has no paid version, account, server or tracking. You use the Claude Code or Codex access you already have, and its work counts towards that plan's normal limits.

## Questions

**Is this an artificial general intelligence plugin?**
It is an AGI-inspired plugin. It adds a structured way of working to the AI model you already use, and does not change the model itself.

**Is it safe to install?**
The skills are text instructions, and nothing runs by itself. The only program is the optional monitor. It runs when you start it, only reads files, and can be reached only from your own computer. The `evals` folder holds test files that run only if you start the tests. You can read every file here first.

**Is it only for programmers?**
No. It also covers research, writing and planning.

## Contribute

Found a task where Provewise made things worse? [Open an issue](https://github.com/aanthonytomas/artificial-general-intelligence-skill-plugin/issues). Those reports help most. See [CONTRIBUTING.md](CONTRIBUTING.md) before changing a skill.
