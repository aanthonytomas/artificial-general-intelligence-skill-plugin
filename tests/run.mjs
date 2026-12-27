// Runs the test cases using your Claude plan only, never paid credit.
//
//   node tests/run.mjs trial        2 cases, to confirm the setup works
//   node tests/run.mjs control      simple control and no plugin, all cases
//   node tests/run.mjs provewise    Provewise only, compared with saved results
//
// Options: --runs 3 (default 1)   --model sonnet (default haiku)   --dry-run
//          --only 20,21 (cases by number)
//
// It checks your plan before every case and stops if a run could cost money.
// Finished cases are saved, so run the same command later to continue. Saved
// results are used only while the skill and the cases stay the same.
import { execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STOP_AT_PERCENT = 70; // Leaves room in your plan for normal work.
const CASE_BRAKE_USD = 3; // List-price estimate used as an emergency brake. It is not a bill.
const PAID_SETTINGS = [
  'ANTHROPIC_API_KEY', 'ANTHROPIC_AUTH_TOKEN', 'ANTHROPIC_BASE_URL',
  'CLAUDE_CODE_USE_BEDROCK', 'CLAUDE_CODE_USE_VERTEX', 'CLAUDE_CODE_USE_FOUNDRY',
];

const PLANS = {
  trial: { plugin: 'tests/control-plugin', ablation: 'with-without', only: ['01-wrong-diagnosis', '09-rename-variable'] },
  control: { plugin: 'tests/control-plugin', ablation: 'with-without' },
  provewise: { plugin: 'plugins/provewise', ablation: 'none' },
};

function stop(message) {
  console.error(`\nStopped: ${message}`);
  process.exit(1);
}

const args = process.argv.slice(2);
const mode = args[0];
const option = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const runs = Number(option('--runs', '1'));
const model = option('--model', 'haiku');
const plan = Object.hasOwn(PLANS, mode ?? '') ? PLANS[mode] : null;

if (!plan) stop('choose trial, control or provewise. Example: node tests/run.mjs trial');
if (!Number.isInteger(runs) || runs < 1 || runs > 10) stop('--runs must be a whole number from 1 to 10.');
if (!/^[a-z0-9.-]+$/.test(model ?? '')) stop('--model must be a model name such as haiku.');
if (!existsSync(join(ROOT, plan.plugin, '.claude-plugin', 'plugin.json'))) stop(`${plan.plugin} is not built yet.`);

const claude = (command) => execSync(`claude ${command}`, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });

let signedIn = false;

function checkPlanOnly() {
  const paid = PAID_SETTINGS.filter((name) => process.env[name]);
  if (paid.length) stop(`${paid.join(', ')} is set, so runs could be billed. Remove it and try again.`);

  let auth;
  let usage;
  try {
    if (!signedIn) auth = JSON.parse(claude('auth status'));
    // "/usage" is answered by Claude Code itself and makes no model call.
    usage = JSON.parse(claude('-p "/usage" --model haiku --output-format json')).result;
  } catch {
    stop('could not read your Claude sign-in or usage. Run "claude" and try again.');
  }
  if (auth && (auth.authMethod !== 'claude.ai' || auth.apiProvider !== 'firstParty')) stop('you are not signed in with a Claude plan.');
  signedIn = true;
  if (/^.*\bcredits?\b.*$/im.test(usage)) stop('paid usage credits are on for your account. Turn them off first.');

  const percents = [...usage.matchAll(/^Current .*?: (\d+)% used/gim)].map((match) => Number(match[1]));
  if (!percents.length) stop('could not read how much of your plan is used.');
  const used = Math.max(...percents);
  if (used >= STOP_AT_PERCENT) stop(`${used}% of your plan is used. Run the same command after it resets to continue.`);
  return used;
}

function readResult(path) {
  if (!existsSync(path)) return null;
  const result = JSON.parse(readFileSync(path, 'utf8'));
  return result.partial ? null : result;
}

// Changes whenever a skill, agent or test case in the plugin changes.
function fingerprint(plugin) {
  const hash = createHash('sha256');
  const files = readdirSync(join(ROOT, plugin), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !/^(README|LICENSE)/.test(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((path) => !/[\\/]results[\\/]/.test(path.slice(ROOT.length)))
    .sort();
  for (const path of files) hash.update(path.slice(ROOT.length).replaceAll('\\', '/')).update(readFileSync(path));
  return hash.digest('hex').slice(0, 8);
}

const resultsDir = (name, plugin) => `tests/results/${name}-${model}-${runs}x-${fingerprint(plugin)}`;

execSync('node tests/sync-control.mjs', { cwd: ROOT, stdio: 'inherit' });

const evals = join(ROOT, plan.plugin, 'evals');
const only = option('--only', '').split(',').filter(Boolean);
const cases = (plan.only ?? readdirSync(evals).filter((name) => existsSync(join(evals, name, 'prompt.md'))))
  .filter((name) => !only.length || only.includes(name.slice(0, 2)));
if (!cases.length) stop('no case has that number. Example: --only 20,21');
const outDir = resultsDir(mode, plan.plugin);
const baselineDir = mode === 'provewise' ? resultsDir('control', PLANS.control.plugin) : outDir;

for (const name of cases) {
  const out = `${outDir}/${name}`;
  if (readResult(join(ROOT, out, 'aggregate-result.json'))) {
    console.log(`saved   ${name}`);
    continue;
  }
  const used = checkPlanOnly();
  if (args.includes('--dry-run')) {
    console.log(`ready   ${name} (${used}% of plan used)`);
    continue;
  }
  mkdirSync(join(ROOT, out), { recursive: true });
  const started = Date.now();
  try {
    claude([
      'plugin eval', plan.plugin, `--case ${name}`, `--runs ${runs}`, '-j 4', `--ablation ${plan.ablation}`,
      `--model ${model}`, '--judge-model haiku', '--scaffold', '--trust-plugin', '--no-publish',
      `--max-cost-usd ${CASE_BRAKE_USD}`, `--output-dir ${out}`, '--allow-tools Write Edit',
    ].join(' '));
  } catch {
    // The command also exits with an error when a case scores below 100%.
  }
  if (!readResult(join(ROOT, out, 'aggregate-result.json'))) stop(`${name} did not finish. Run the same command to try again.`);
  console.log(`done    ${name} (${Math.round((Date.now() - started) / 1000)} s, plan was at ${used}%)`);
}

// "skill-fired" and "skill-not-needed" only show whether the skill was used.
const isIndicator = (grader) => grader.name.startsWith('skill-');

// A run passes only if every scored grader passes.
function countPasses(armRuns = []) {
  const passed = armRuns.filter((run) => !run.error && run.graders.every((g) => g.passed || isIndicator(g)));
  return { passed: passed.length, total: armRuns.length };
}

function summarize() {
  const totals = {};
  const add = (label, { passed, total }) => {
    if (!total) return '-';
    totals[label] ??= { passed: 0, total: 0 };
    totals[label].passed += passed;
    totals[label].total += total;
    return `${passed}/${total}`;
  };

  let listPrice = 0;
  const rows = [];
  for (const name of cases) {
    const result = readResult(join(ROOT, outDir, name, 'aggregate-result.json'));
    if (!result) continue;
    const baseline = readResult(join(ROOT, baselineDir, name, 'aggregate-result.json'));
    const row = { case: name, 'no plugin': add('no plugin', countPasses(baseline?.cases[0].arms.without)) };
    row.control = add('control', countPasses(baseline?.cases[0].arms.with));
    if (mode === 'provewise') row.provewise = add('provewise', countPasses(result.cases[0].arms.with));
    const used = result.cases[0].arms.with.map((run) => run.graders.find(isIndicator)).filter(Boolean);
    row['skill used'] = `${used.filter((g) => g.passed === (g.name === 'skill-fired')).length}/${used.length}`;
    rows.push(row);
    listPrice += result.costUsd;
  }
  if (!rows.length) return;
  console.table(rows);
  for (const [label, { passed, total }] of Object.entries(totals)) {
    console.log(`${label}: ${passed} of ${total} runs passed (${Math.round((100 * passed) / total)}%)`);
  }
  console.log(`Paid: $0, covered by your plan. The same runs at list price: about $${listPrice.toFixed(2)}.`);
}

summarize();
