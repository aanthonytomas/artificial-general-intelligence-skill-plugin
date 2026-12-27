# Artificial General Intelligence (AGI) Inspired Skill and Plugin for Claude Code and Codex

**Provewise** is a free, open-source skill inspired by artificial general intelligence (AGI). It makes Claude Code and OpenAI Codex plan, check their work against real evidence, and tell you what they could not confirm.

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

Provewise is designed to start by itself when a task has several steps or could easily go wrong. To make sure it is used, start your message with its name:

| Tool | Type this |
|---|---|
| Claude Code | `/provewise:provewise` |
| Codex | `$provewise:provewise` |

For example, in Claude Code:

```
/provewise:provewise The export is slow because of the database. Which index should I add?
```

It should measure or read first, and tell you if the database is not the cause.

## How the AGI-inspired workflow works

1. **Size** the task. Simple ones skip everything below.
2. **Frame** the goal and decide what would show that it is done.
3. **Ground** the work in real files, documents and data.
4. **Choose** between options when the choice matters.
5. **Act** in small steps, and ask before anything irreversible.
6. **Verify** with evidence from outside the model, such as a test or a source.
7. **Challenge** important results with a separate read-only skeptic.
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

Codex, after adding the marketplace above:

```
codex plugin add provewise-repo-growth@provewise
```

## Does it work?

Version 0.1.0 is an early version, and its effect is still being measured. It is compared with **no plugin** and with a **one-sentence prompt** ("Plan first, and check your work before answering"). The results will be published here, including the bad ones.

See [the 12 test cases, and how to run them without paid credit](plugins/provewise/evals/README.md).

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
It contains only text instructions: no scripts that run by themselves, no hooks and no servers. The `evals` folder holds test files that run only if you start the tests. You can read every file here first.

**Is it only for programmers?**
No. It also covers research, writing and planning.

## Contribute

Found a task where Provewise made things worse? [Open an issue](https://github.com/aanthonytomas/artificial-general-intelligence-skill-plugin/issues). Those reports help most. See [CONTRIBUTING.md](CONTRIBUTING.md) before changing a skill.
