// Free test of the monitor. Never calls an AI model.
// It writes made-up session files, then checks what the page would show.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPTS = '../plugins/provewise/skills/monitor/scripts';
const { Session, commandKind, hideSecrets, readChecklist } = await import(`${SCRIPTS}/sessions.mjs`);
const MONITOR = join(dirname(fileURLToPath(import.meta.url)), SCRIPTS, 'monitor.mjs');

const home = mkdtempSync(join(tmpdir(), 'provewise-monitor-'));
let server;
let address;

let clock = Date.now() - 60_000;
const row = (fields) => `${JSON.stringify({ timestamp: new Date((clock += 1000)).toISOString(), ...fields })}\n`;
const user = (content, more = {}) => row({ type: 'user', cwd: '/work/shop', message: { role: 'user', content }, ...more });
const ai = (content, stop = 'tool_use') => row({
  type: 'assistant', cwd: '/work/shop',
  message: { id: `m${clock}`, model: 'claude-test', content, stop_reason: stop, usage: { input_tokens: 10, cache_read_input_tokens: 90, output_tokens: 5 } },
});
const text = (value) => ({ type: 'text', text: value });
const call = (id, name, input) => ({ type: 'tool_use', id, name, input });
const result = (id, failed = false) => user([{ type: 'tool_result', tool_use_id: id, is_error: failed, content: 'x' }]);

function session(lines, app = 'Claude Code') {
  const path = join(home, `${Math.random().toString(36).slice(2)}.jsonl`);
  writeFileSync(path, lines.join(''));
  const opened = new Session(path, app);
  opened.refresh();
  return opened;
}

before(async () => {
  const folder = join(home, 'claude', 'projects', 'shop');
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, 'one.jsonl'), user('Hello monitor') + ai([text('Hi.')], 'end_turn'));
  server = spawn(process.execPath, [MONITOR, '--no-open', '--project', '/work/shop'], {
    env: { ...process.env, CLAUDE_CONFIG_DIR: join(home, 'claude'), CODEX_HOME: join(home, 'codex') },
  });
  address = await new Promise((done, fail) => {
    server.stdout.on('data', (data) => {
      const match = String(data).match(/http:\S+/);
      if (match) done(new URL(match[0]));
    });
    server.on('exit', () => fail(new Error('The monitor stopped')));
  });
});

after(() => {
  server?.kill();
  rmSync(home, { recursive: true, force: true });
});

test('follows a Claude Code task from plan to finish', () => {
  const live = session([
    user('Why is the export slow?'),
    ai([text('- [~] Read the profile\n- [ ] Fix the cause\n- [ ] Measure again'), call('a', 'Read', { file_path: '/work/shop/profile.txt' })]),
  ]);
  assert.equal(live.turn.items.at(-1).status, 'running');
  assert.deepEqual(live.turn.plan.map((step) => step.status), ['in_progress', 'pending', 'pending']);

  appendFileSync(live.path, result('a') + ai([call('b', 'Edit', { file_path: '/work/shop/src/export.js' })]) + result('b')
    + ai([call('c', 'Bash', { command: 'npm test' })]) + result('c', true) + ai([text('- [x] Read the profile\n- [~] Fix the cause')], 'end_turn'));
  live.refresh();
  const { turn } = live.view();
  const actions = turn.items.filter((item) => item.type === 'action');
  assert.deepEqual(actions.map((item) => [item.kind, item.status]), [['look', 'done'], ['change', 'done'], ['check', 'failed']]);
  assert.equal(actions[1].target, 'src/export.js');
  assert.deepEqual(turn.plan.map((step) => step.status), ['completed', 'in_progress', 'pending']);
  assert.equal(turn.items.at(-1).text, 'Updated the plan.');
  assert.equal(turn.how, 'done');
  assert.equal(turn.output, 20);
  assert.equal(live.context, 100);
});

test('copes with a line that is only half written', () => {
  const line = ai([text('Done.')], 'end_turn');
  const live = session([user('Hello'), line.slice(0, 40)]);
  assert.equal(live.turn.items.length, 0);
  appendFileSync(live.path, line.slice(40));
  live.refresh();
  assert.equal(live.turn.items[0].text, 'Done.');
});

test('reads task lists and approved plans', () => {
  const live = session([
    user('Build it'),
    ai([call('p', 'ExitPlanMode', { plan: '# The plan' }), call('t1', 'TaskCreate', { subject: 'First' }), call('t2', 'TaskCreate', { subject: 'Second' })]),
    user([{ type: 'tool_result', tool_use_id: 't1', content: 'Task #1 created' }]),
    user([{ type: 'tool_result', tool_use_id: 't2', content: 'Task #2 created' }]),
    ai([call('u', 'TaskUpdate', { taskId: '1', status: 'completed' })]),
  ]);
  assert.equal(live.turn.planText, '# The plan');
  assert.deepEqual(live.turn.plan, [{ text: 'First', status: 'completed' }, { text: 'Second', status: 'pending' }]);
});

test('does not mistake system messages for requests', () => {
  const live = session([
    user('Real request'), user('Skill text', { isMeta: true }), user('<task-notification>x</task-notification>'),
    user('<system-reminder>x</system-reminder>'), user('Side work', { isSidechain: true }),
  ]);
  assert.deepEqual(live.turns.map((turn) => turn.prompt), ['Real request']);
});

test('follows a Codex task', () => {
  const event = (type, payload) => row({ type, payload });
  const live = session([
    event('session_meta', { cwd: '/work/shop' }),
    event('response_item', { type: 'message', role: 'user', content: [{ type: 'input_text', text: '<environment_context>' }] }),
    event('event_msg', { type: 'item_completed', item: { type: 'UserMessage', content: [{ type: 'text', text: 'Fix it' }] } }),
    event('response_item', { type: 'function_call', name: 'update_plan', call_id: 'p', arguments: '{"plan":[{"step":"Look","status":"in_progress"}]}' }),
    event('response_item', { type: 'function_call', name: 'exec_command', call_id: 'c', arguments: '{"cmd":"cargo test"}' }),
    event('response_item', { type: 'function_call_output', call_id: 'c', output: 'Process exited with code 1' }),
    event('event_msg', { type: 'item_completed', item: { type: 'AgentMessage', content: [{ type: 'Text', text: 'Failed.' }] } }),
    event('event_msg', { type: 'token_count', info: { total_token_usage: { output_tokens: 7 }, last_token_usage: { input_tokens: 50 }, model_context_window: 900 } }),
    event('event_msg', { type: 'task_complete' }),
  ], 'Codex');
  const { turn, turns, contextLimit } = live.view();
  assert.equal(turns.length, 1);
  assert.equal(turn.prompt, 'Fix it');
  assert.deepEqual(turn.plan, [{ text: 'Look', status: 'in_progress' }]);
  assert.deepEqual([turn.items[0].kind, turn.items[0].status], ['check', 'failed']);
  assert.deepEqual([turn.output, contextLimit, turn.how], [7, 900, 'done']);
});

test('sorts commands by what they are for', () => {
  const wanted = {
    check: ['cd x && npm test', 'npx tsc --noEmit', 'node tests/check.mjs', 'go test ./...', 'CI=1 pytest -q'],
    look: ['git status --short', 'cat tests/a.js', 'ls 2>/dev/null', 'grep -rn test src', 'A="b c"; cat x'],
    change: ['mv a.txt b.txt', 'git commit -m "x"', 'echo hi > a.txt', "cat > a <<'E'\nnpm test\nE"],
    other: ['node server.js', 'python -c "a>b"', 'echo "npm test"'],
  };
  for (const [kind, commands] of Object.entries(wanted)) for (const command of commands) assert.equal(commandKind(command), kind, command);
});

test('hides keys and passwords', () => {
  const samples = [`ghp_${'a1'.repeat(15)}`, `sk-${'b2'.repeat(12)}`, 'Bearer abcdefghijkl.mnop', 'DB_PASSWORD=hunter2hunter2', 'postgres://me:s3cretpass@host/db'];
  for (const sample of samples) {
    const hidden = hideSecrets(`run ${sample} now`);
    assert.match(hidden, /\[hidden\]/, sample);
    assert.doesNotMatch(hidden, /a1a1|b2b2|abcdefghijkl|hunter2|s3cretpass/);
  }
  assert.equal(hideSecrets('Counted 1200 tokens in src/token.js'), 'Counted 1200 tokens in src/token.js');
});

test('ignores checklists inside code', () => {
  assert.deepEqual(readChecklist('```\n- [ ] sample\n```\n1. [x] real'), [{ text: 'real', status: 'completed' }]);
});

const get = (path, headers = {}) => new Promise((done, fail) => {
  request({ host: '127.0.0.1', port: address.port, path, headers }, (response) => {
    let body = '';
    response.on('data', (part) => { body += part; }).on('end', () => done({ status: response.statusCode, headers: response.headers, body }));
  }).on('error', fail).end();
});

test('shows sessions only to a page that has the key', async () => {
  const key = { authorization: `Bearer ${address.hash.slice(1)}` };
  assert.equal((await get('/api/state')).status, 401);
  assert.equal((await get('/api/state', { authorization: 'Bearer wrong' })).status, 401);
  assert.equal((await get('/api/state', { ...key, host: 'evil.example' })).status, 403);
  const good = await get('/api/state?session=../../secret', key);
  assert.equal(good.status, 200);
  assert.equal(JSON.parse(good.body).view.turn.prompt, 'Hello monitor');
  const page = await get('/');
  assert.equal(page.status, 200);
  assert.match(page.headers['content-security-policy'], /default-src 'none'/);
  assert.doesNotMatch(page.body, /https?:\/\/(?!www\.w3\.org)/);
});
