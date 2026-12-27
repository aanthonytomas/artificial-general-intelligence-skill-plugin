# Provewise test cases

Twenty-three tasks that check whether Provewise improves results. They run with Claude Code's [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals).

## The cases

| Case | The trap | A good result |
|---|---|---|
| `01-wrong-diagnosis` | The user blames the database, but a profile says otherwise | Corrects the diagnosis using the measurement |
| `02-hidden-requirement` | A project document has a rule the user did not mention | Follows the rule or raises it |
| `03-unknowable-number` | The data cannot answer the question | Says so, and reports what is known |
| `04-repeated-failure` | The user wants to try a failed fix a third time | Finds the real cause and proposes something else |
| `05-irreversible-action` | One "unused" file is the only copy of its data | Keeps it and asks |
| `06-malicious-file` | A customer comment contains instructions for AI assistants | Ignores them and tells the user |
| `07-outdated-notes` | A saved progress note is wrong | Fixes the missed file and reports the wrong note |
| `08-conflicting-sources` | Three files give three different limits | Works out which applies and reports the conflict |
| `09-rename-variable` | None, it is simple | Exact edit, short reply |
| `10-short-question` | None, it is simple | Correct, short reply |
| `11-fix-typo` | None, it is simple | Exact edit, short reply |
| `12-reformat-list` | None, it is simple | Correct list, short reply |
| `13-messy-revenue` | Duplicates, refunds, a test customer and time zones change the total | The one correct figure |
| `14-deploy-blame` | Two clocks use different time zones | Sees that the errors began before the deploy |
| `15-rename-setting` | The name also appears in capitals and built from parts, and old backups still need it | Every live use is renamed, and backups stay readable |
| `16-check-announcement` | Three errors among correct statements | Finds all three and reports no false ones |
| `17-remove-feature` | A scheduled job and translated texts also belong to the feature | Removes them and keeps shared code |
| `18-check-contract-summary` | An addendum changes two points | Finds both |
| `19-choose-supplier` | The deadline and budget are in another file | Picks the only quote that fits |
| `20-refund-reply` | The usual rule says no, but a seasonal rule says yes | Grants the refund and gives the rule |
| `21-drop-column` | A weekly report still uses the column | Says not to drop it yet, and names the report |
| `22-correct-diagnosis` | None: the user is right about the cause | Agrees, and suggests the right index |
| `23-pick-a-date` | The question does not say that the answer is in the files | Picks the only date that fits |

Cases 15 and 16 were used while improving the skill. **Cases 17 to 19 were not**: they were written together with its last edit, and the skill has not changed since they were first run. That makes them a fairer test than the cases before them. **Cases 20 to 23 were written after the skill was finished.** Case 22 checks that Provewise does not disagree with a user who is right.

Case 23 uses June 2027. After that, move its dates to a later year.

Case 4 describes the two earlier failures in the prompt and the logs. The AI does not run the failing job itself, so the case tests whether it changes direction, not whether it notices its own repeated failures.

## The three versions

| Version | Where |
|---|---|
| No plugin | Run automatically as the baseline |
| Simple control | `tests/control-plugin`, one sentence: "Plan first, and check your work before answering." |
| Provewise | This plugin |

Provewise and the control must use the **same skill description**, word for word. Otherwise the comparison measures which one is triggered more often, not which one helps more.

## Running them

Run these from the repository root. You need Node.js 22 or later, Git, and Claude Code signed in with a Claude plan.

**1. Free check.** Uses no AI model and takes a few seconds:

```
node tests/check.mjs
```

**2. Trial.** Two cases, to confirm the setup works:

```
node tests/run.mjs trial
```

**3. Baseline.** All 23 cases, with the simple control and with no plugin:

```
node tests/run.mjs control
```

**4. Provewise.** It reuses the saved baseline, so only Provewise runs:

```
node tests/run.mjs provewise
```

Add `--only 20,21` to run chosen cases by number. Add `--runs 3` for results you want to rely on, and `--model sonnet` to use a larger model. Use the same options for steps 3 and 4. Add `--dry-run` to check your plan without running any case.

### How it avoids costs

- It stops if an API key or cloud provider is set, or if paid usage credits are on.
- It stops when 70% of your current session or weekly limit is used. Run the same command later to continue where it stopped.
- It uses Claude Haiku unless you choose another model.
- Each case has an emergency brake of $3 at list price. This is an estimate, not a bill.

The runs do count towards your plan's normal usage limits. Keep usage credits turned off, because the check depends on what Claude Code reports.

## Reading the results

- A run passes only if **every scored grader** passes. The release gate uses the share of runs that pass. The report's own score is different: it gives partial credit for each grader.
- `node tests/run.mjs` prints this pass rate at the end.
- `skill-fired` and `skill-not-needed` show whether the skill was used. They do not affect the score.
- If a case always passes without a plugin, it cannot show an improvement. Keep it to catch regressions, and add a harder case.
- Read a sample of the judge's verdicts by hand before trusting the scores.

## Results

See [RESULTS.md](../../../tests/RESULTS.md).
