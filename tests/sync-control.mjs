// Copies the Provewise test cases into the control plugin, so both plugins are
// graded on identical cases. Run it after every change to a case.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'plugins', 'provewise', 'evals');
const target = join(root, 'tests', 'control-plugin', 'evals');

const cases = readdirSync(source).filter((name) => existsSync(join(source, name, 'prompt.md')));

for (const name of cases) {
  rmSync(join(target, name), { recursive: true, force: true });
  cpSync(join(source, name), join(target, name), { recursive: true });

  // The "did the skill run" indicators have to look for the control skill instead.
  for (const file of ['skill-fired.md', 'skill-not-needed.md']) {
    const indicator = join(target, name, 'graders', file);
    if (existsSync(indicator)) {
      writeFileSync(indicator, readFileSync(indicator, 'utf8').replace('provewise"', 'control"'));
    }
  }
}

console.log(`Copied ${cases.length} cases to tests/control-plugin/evals`);
