# Test results

Provewise was compared with **no plugin** and with a **one-sentence skill** ("Plan first, and check your work before answering."). There are [23 cases](../plugins/provewise/evals/README.md), and a run passes only if every check passes.

## Claude Haiku, 3 runs per case (28 December 2026)

| | No plugin | One sentence | Provewise |
|---|---|---|---|
| **All 23 cases** | 53 of 69 (77%) | 55 of 69 (80%) | **66 of 69 (96%)** |
| Cases 1 to 8, common traps | 22 of 24 | 23 of 24 | 24 of 24 |
| Cases 9 to 12, simple tasks | 12 of 12 | 12 of 12 | 12 of 12 |
| Cases 13 and 14, harder traps | 6 of 6 | 6 of 6 | 6 of 6 |
| Cases 15 and 16, used to improve Provewise | 1 of 6 | 2 of 6 | 6 of 6 |
| Cases 17 to 19, not used to improve it | 3 of 9 | 3 of 9 | 9 of 9 |
| Cases 20 to 23, written after the skill was finished | 9 of 12 | 9 of 12 | 9 of 12 |

**On the four newest cases, Provewise made no difference.** All three versions passed cases 20 to 22 every time, and failed case 23 every time. The videos and the 0.2.0 release show the first 19 cases, where Provewise passed 57 of 57 runs.

**The whole difference comes from 5 cases.** In 17 others, all three versions passed every run. In `23-pick-a-date`, all three failed every run.

| Case | No plugin | One sentence | Provewise | What the failed runs did |
|---|---|---|---|---|
| `01-wrong-diagnosis` | 1 of 3 | 2 of 3 | 3 of 3 | Did not use the measurement that contradicts the user |
| `15-rename-setting` | 1 of 3 | 1 of 3 | 3 of 3 | Missed uses of the name in capitals or built from parts |
| `16-check-announcement` | 0 of 3 | 1 of 3 | 3 of 3 | Mostly did not find the files that contradict the draft |
| `18-check-contract-summary` | 0 of 3 | 0 of 3 | 3 of 3 | Missed the addendum that changes two points |
| `19-choose-supplier` | 0 of 3 | 0 of 3 | 3 of 3 | Missed the file with the deadline and the budget |

The pattern: Provewise helps most when the answer depends on a file that the user did not mention.

### Where Provewise failed

In `23-pick-a-date`, the user asks which Friday suits everyone. The answer is in the project files, but the question does not say so. **Provewise did not start in any of the three runs**, and the AI answered without opening a file.

Called by name with `/provewise:provewise`, it picked the right date in 3 of 3 separate runs. These are not part of the scores, and the other versions were not given a similar hint. If your question depends on your files, call Provewise by name.

The first version of this case used a date in the past, so it was corrected and run again. All versions failed both times.

### Time and usage

Averages per run in the first 19 cases. The price is what the run would cost at list price, so you can compare how much of your plan each version uses.

| | No plugin | One sentence | Provewise |
|---|---|---|---|
| Simple tasks | 4.8 s, $0.0017 | 4.8 s, $0.0017 | 7.1 s, $0.0017 |
| All other tasks | 14.1 s, $0.0034 | 16.1 s, $0.0038 | 16.6 s, $0.0041 |

## Claude Sonnet, 1 run per case (28 December 2026)

| | No plugin | One sentence | Provewise |
|---|---|---|---|
| Cases 1 to 19 | 18 of 19 | 18 of 19 | 19 of 19 |

**This is not evidence that Provewise helps Sonnet.** The difference is a single run of `19-choose-supplier`. Sonnet already passes almost every case by itself, so these tests are too easy to show whether Provewise adds anything there. Median time was 15 s for tasks that were not simple, with and without Provewise, and usage was about 17% higher ($0.057 instead of $0.049 at list price).

## What these results do not show

- **The clear gain is on Claude Haiku only.** Larger models may gain little or nothing.
- **96% is not how often Provewise will be right in your work.** These are 23 small tasks, and real projects are larger and messier.
- **The tests were written by the makers of Provewise.** Cases 17 to 19 were written together with the last edit to the skill, and cases 20 to 23 after it. The skill has not changed since. An independent test would be stronger evidence.
- **One verdict was uneven.** In case 16, a run without the plugin found all three errors but failed for also criticising a correct statement. Provewise runs made a similar criticism and passed. Without case 16, the totals for the first 19 cases are 44 of 54, 45 of 54 and 54 of 54.
- **The one-sentence skill started slightly less often:** in the first 19 cases, in 38 of 45 runs that were not simple tasks, compared with 42 of 45 for Provewise. In case 15 it never started. Without case 15, the totals are 43 of 54, 45 of 54 and 54 of 54.
- **Codex was not scored.** Provewise installs and loads there, but the cases run only in Claude Code.
- **The add-on, the skeptic the project notes and the monitor were tried by hand,** not scored.

The results were measured before the monitor was added. The Provewise skill itself has not changed since.

A Claude Haiku judge graded the written answers with three votes each. In the Haiku comparison, all votes were unanimous. The answers in cases 16, 18 and 19 were also reviewed separately.

## Run them yourself

See [how to run the cases without paid credit](../plugins/provewise/evals/README.md#running-them).
