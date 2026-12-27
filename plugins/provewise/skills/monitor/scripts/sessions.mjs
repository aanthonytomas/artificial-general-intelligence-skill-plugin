// Finds and reads the session files that Claude Code and Codex already keep on
// this computer. Only reads: it never changes a file and never calls an AI model.
import { closeSync, existsSync, openSync, readdirSync, readSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, isAbsolute, join, relative } from 'node:path';

const MAX_BYTES = 40e6; // Longer sessions are read from here back to save memory.
const MAX_TURNS = 30;
const MAX_ITEMS = 600;
const DAY = 86_400_000;

// ---------- Text helpers ----------

const SECRETS = [
  /\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}/g,
  /\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_\w{20,}/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]*/g,
  /(?<=\bBearer\s+)[\w.~+/-]{12,}/gi,
  /(?<=:\/\/[^\s:/@]+:)[^\s@]+(?=@)/g,
  /(?<=\b\w*(?:password|passwd|secret|token|api_?key)\w*["']?\s*[=:]\s*["']?)[^\s"',;&]{6,}/gi,
];

export function hideSecrets(text) {
  return SECRETS.reduce((result, pattern) => result.replace(pattern, '[hidden]'), String(text ?? ''));
}

const short = (text, max) => {
  const clean = hideSecrets(text).trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
};
const oneLine = (text, max = 140) => short(String(text ?? '').replace(/\s+/g, ' '), max);

function shortPath(path, cwd) {
  if (!path) return '';
  const rel = cwd && isAbsolute(path) ? relative(cwd, path) : path;
  return oneLine(rel.startsWith('..') || isAbsolute(rel) ? basename(path) : rel.replaceAll('\\', '/') || '.');
}

// ---------- What a command is for ----------

const CHECK = [
  /^(?:(?:npx|bunx|pnpm exec|uv run|poetry run|python3? -m)\s+)?(?:jest|vitest|pytest|mocha|playwright test|cypress|tsc|eslint|biome|ruff|mypy|pyright|rspec|phpunit|shellcheck)\b/,
  /^(?:npm|pnpm|yarn|bun|make|just|rake|composer)\s+(?:run\s+)?\S*(?:test|lint|check|build|verify|validate)/,
  /^(?:cargo|go|dotnet|deno|swift|flutter|mvn|gradle|\.\/gradlew|\.\/mvnw)\s.*\b(?:test|check|build|vet|clippy|lint|analyze|verify)\b/,
  /^(?:node|python3?|ruby|php|bash|sh)\s+(?:--test\b|\S*(?:test|spec|check|verify|validate))/,
];
const CHANGE = [
  /^(?:rm|mv|cp|mkdir|touch|sed -i|chmod|patch|apply_patch|remove-item|move-item|copy-item|set-content|new-item|out-file)\b/i,
  /^git (?:add|commit|push|checkout|switch|merge|rebase|reset|restore|stash|rm|mv|tag)\b/,
  /^(?:npm|pnpm|yarn|bun|pip3?|uv|cargo|composer|gem) (?:i|install|add|remove|uninstall|update)\b/,
  /(?:^|[^0-9&>-])>{1,2}\s*(?!\/dev\/null|\$null|&)[\w"'./$~]/,
];
const LOOK = /^(?:cat|bat|ls|dir|head|tail|less|grep|rg|find|fd|sed -n|awk|wc|stat|tree|jq|file|pwd|which|type|curl|diff|du|get-content|get-childitem|select-string|test-path|git (?:log|status|diff|show|blame|branch|ls-files|grep|remote))\b/i;

// Variables and folder changes at the start of a command say little about what it does.
const SETUP = /^(?:(?:\w+=(?:"[^"]*"|'[^']*'|[^\s;]*)(?:\s*;|(?=\s))|cd\s+(?:"[^"]*"|'[^']*'|[^\s;&]+)\s*(?:&&|;))\s*)+/;

export function commandKind(command) {
  const parts = String(command ?? '')
    .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\b/g, '') // Leave out text that is only written to a file,
    .replace(/"(?:\\.|[^"\\])*"|'[^']*'/g, '""') // and quoted text, which is data.
    .split(/&&|\|\||[;|\n]/)
    .map((part) => part.trim().replace(SETUP, ''))
    .filter((part) => part && !/^(?:cd\b|\w+=(?:"")?$)/.test(part));
  if (parts.some((part) => CHECK.some((pattern) => pattern.test(part)))) return 'check';
  if (parts.some((part) => CHANGE.some((pattern) => pattern.test(part)))) return 'change';
  if (parts.some((part) => LOOK.test(part))) return 'look';
  return 'other';
}

function describeTool(name, input, cwd) {
  const path = shortPath(input.file_path ?? input.notebook_path ?? input.path, cwd);
  switch (name) {
    case 'Read': return { kind: 'look', doing: 'Reading', did: 'Read', target: path, file: path };
    case 'Grep': return { kind: 'look', doing: 'Searching for', did: 'Searched for', target: oneLine(input.pattern, 80) };
    case 'Glob': return { kind: 'look', doing: 'Listing', did: 'Listed', target: oneLine(input.pattern, 80) };
    case 'WebSearch': return { kind: 'look', doing: 'Searching the web for', did: 'Searched the web for', target: oneLine(input.query, 100) };
    case 'WebFetch': return { kind: 'look', doing: 'Opening', did: 'Opened', target: oneLine(input.url, 100) };
    case 'Edit': case 'MultiEdit': case 'NotebookEdit':
      return { kind: 'change', doing: 'Editing', did: 'Edited', target: path, file: path };
    case 'Write': return { kind: 'change', doing: 'Writing', did: 'Wrote', target: path, file: path };
    case 'Bash': case 'PowerShell': case 'exec_command': case 'shell': case 'shell_command': case 'local_shell': {
      const command = [].concat(input.command ?? input.cmd ?? '').join(' ');
      return {
        kind: commandKind(command), doing: input.description ? '' : 'Running', did: input.description ? '' : 'Ran',
        target: oneLine(input.description || command.replace(SETUP, '') || command), detail: input.description ? short(command, 600) : '',
      };
    }
    case 'Agent': case 'Task':
      return { kind: 'other', doing: 'Waiting for a helper:', did: 'Used a helper:', target: oneLine(input.description) };
    case 'Skill': return { kind: 'other', doing: 'Loading the skill', did: 'Loaded the skill', target: oneLine(input.skill) };
    case 'AskUserQuestion':
      return { kind: 'other', ask: true, doing: 'Asking you:', did: 'Asked you:', target: oneLine(input.questions?.[0]?.question) };
    case 'ExitPlanMode': return { kind: 'other', ask: true, doing: 'Waiting for you to approve the plan', did: 'Showed you the plan', target: '' };
    default: {
      const label = name.replace(/^mcp__/, '').replaceAll('__', ': ').replaceAll('_', ' ');
      return { kind: 'other', doing: 'Using', did: 'Used', target: oneLine(label) };
    }
  }
}

// ---------- One session ----------

const sameStep = (text) => text.toLowerCase().replace(/[`*_.\s]+/g, ' ').trim();
const STEP = /^\s*(?:[-*+]|\d+[.)])\s+\[([ xX~>-])\]\s+(.+?)\s*$/;
const STEP_STATUS = { ' ': 'pending', x: 'completed', X: 'completed', '~': 'in_progress', '>': 'in_progress', '-': 'in_progress' };

export function readChecklist(text) {
  const steps = [];
  for (const line of String(text).replace(/```[\s\S]*?(?:```|$)/g, '').split('\n')) {
    const match = line.match(STEP);
    if (match) steps.push({ text: oneLine(match[2], 200), status: STEP_STATUS[match[1]] });
  }
  return steps;
}

export class Session {
  constructor(path, app) {
    Object.assign(this, {
      path, app, offset: 0, rest: Buffer.alloc(0), version: 0, turns: [], calls: new Map(), tasks: new Map(),
      title: '', cwd: '', model: '', updated: 0, seen: new Set(), context: 0, contextLimit: 0, cut: false,
    });
  }

  get turn() { return this.turns.at(-1); }

  // Reads only what was added since last time.
  refresh() {
    const { size } = statSync(this.path);
    if (size < this.offset) Object.assign(this, new Session(this.path, this.app), { version: this.version + 1 });
    if (size === this.offset) return false;
    if (!this.offset && size > MAX_BYTES) {
      this.offset = size - MAX_BYTES;
      this.cut = true;
    }
    const chunk = Buffer.alloc(size - this.offset);
    const file = openSync(this.path, 'r');
    try {
      let done = 0;
      while (done < chunk.length) {
        const read = readSync(file, chunk, done, chunk.length - done, this.offset + done);
        if (!read) break;
        done += read;
      }
    } finally {
      closeSync(file);
    }
    this.offset = size;
    const data = Buffer.concat([this.rest, chunk]);
    let start = 0;
    for (let end = data.indexOf(10); end !== -1; end = data.indexOf(10, start)) {
      this.addLine(data.toString('utf8', start, end));
      start = end + 1;
    }
    this.rest = Buffer.from(data.subarray(start));
    this.version += 1;
    return true;
  }

  addLine(line) {
    if (!line || line.startsWith('{"type":"api-request')) return;
    let row;
    try {
      row = JSON.parse(line);
    } catch {
      return; // The first line can be incomplete in a long session.
    }
    if (this.app === 'Codex') this.addCodex(row);
    else this.addClaude(row);
  }

  startTurn(prompt, at) {
    const old = this.turn;
    if (old && !old.ended) this.endTurn(old.items.at(-1)?.at ?? at, 'stopped');
    const unfinished = old?.plan.some((step) => step.status !== 'completed');
    this.turns.push({
      id: `${at}-${this.turns.length}`, prompt: short(prompt, 1500), at, ended: 0, how: '', output: 0,
      plan: unfinished ? old.plan : [], planText: unfinished ? old.planText : '', items: [],
    });
    if (this.turns.length > MAX_TURNS) this.turns.shift();
  }

  endTurn(at, how) {
    if (!this.turn) return;
    Object.assign(this.turn, { ended: at || 1, how });
    for (const item of this.turn.items) if (item.status === 'running') item.status = 'unknown';
  }

  addItem(item) {
    if (!this.turn) this.startTurn('', item.at);
    this.turn.items.push(item);
    if (this.turn.items.length > MAX_ITEMS) this.turn.items.shift();
  }

  addMessage(text, at) {
    if (!text?.trim()) return;
    const steps = readChecklist(text);
    if (!steps.length) {
      this.addItem({ type: 'message', at, text: short(text, 4000) });
      return;
    }
    // The checklist has its own place on the page, so leave it out of the message.
    const rest = text.split('\n').filter((line) => !STEP.test(line)).join('\n').replace(/\n{3,}/g, '\n\n');
    this.addItem({ type: 'message', at, text: short(rest, 4000) || 'Updated the plan.' });
    // A shorter checklist that repeats known steps updates the plan. Anything else is a new plan.
    const known = new Map(this.turn.plan.map((step) => [sameStep(step.text), step]));
    if (steps.every((step) => known.has(sameStep(step.text)))) {
      const next = new Map(steps.map((step) => [sameStep(step.text), step.status]));
      this.turn.plan = this.turn.plan.map((step) => ({ ...step, status: next.get(sameStep(step.text)) ?? step.status }));
    } else {
      this.turn.plan = steps;
    }
  }

  startCall(id, name, input, at) {
    if (this.calls.has(id)) return;
    const item = { type: 'action', at, status: 'running', ms: 0, ...describeTool(name, input ?? {}, this.cwd) };
    this.calls.set(id, { name, input: input ?? {}, item });
    this.addItem(item);
  }

  endCall(id, failed, at) {
    const call = this.calls.get(id);
    if (!call || call.item.status !== 'running') return;
    call.item.status = failed ? 'failed' : 'done';
    call.item.ms = Math.max(0, at - call.item.at);
  }

  setPlan(steps) {
    if (!this.turn) this.startTurn('', Date.now());
    this.turn.plan = steps.map(({ text, status }) => ({ text: oneLine(text, 200), status: status ?? 'pending' }));
  }

  // ---------- Claude Code ----------

  addClaude(row) {
    if (row.type === 'ai-title') this.title = oneLine(row.aiTitle, 90);
    if ((row.type !== 'user' && row.type !== 'assistant') || row.isSidechain || !row.message) return;
    const at = Date.parse(row.timestamp) || Date.now();
    this.updated = at;
    if (row.cwd) this.cwd = row.cwd;
    const content = Array.isArray(row.message.content) ? row.message.content : [{ type: 'text', text: row.message.content ?? '' }];
    if (row.type === 'assistant') this.addClaudeReply(row, content, at);
    else this.addClaudeInput(row, content, at);
  }

  addClaudeReply(row, content, at) {
    const { id, model, usage, stop_reason: stop } = row.message;
    if (model && model !== '<synthetic>') this.model = model;
    for (const block of content) {
      if (block.type === 'text') this.addMessage(block.text, at);
      if (block.type !== 'tool_use') continue;
      const { name, input = {} } = block;
      if (name === 'TodoWrite') this.setPlan((input.todos ?? []).map((todo) => ({ text: todo.content, status: todo.status })));
      else if (name === 'TaskCreate') this.calls.set(block.id, { name, input });
      else if (name === 'TaskUpdate') this.updateTask(input);
      else {
        this.startCall(block.id, name, input, at);
        if (name === 'ExitPlanMode' && input.plan) this.turn.planText = short(input.plan, 12000);
      }
    }
    if (usage && this.turn) {
      if (!this.seen.has(id)) this.turn.output += usage.output_tokens ?? 0;
      this.seen.add(id);
      this.context = (usage.input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0);
    }
    if (this.turn && !content.some((block) => block.type === 'tool_use')) {
      if (row.isApiErrorMessage) this.endTurn(at, 'error');
      else if (stop && stop !== 'tool_use' && stop !== 'pause_turn') this.endTurn(at, 'done');
    } else if (this.turn) {
      this.turn.ended = 0;
    }
  }

  addClaudeInput(row, content, at) {
    const results = content.filter((block) => block.type === 'tool_result');
    for (const block of results) {
      const call = this.calls.get(block.tool_use_id);
      if (call?.name === 'TaskCreate') this.addTask(call.input, row.toolUseResult?.task?.id ?? JSON.stringify(block.content ?? '').match(/#(\d+)/)?.[1]);
      else this.endCall(block.tool_use_id, block.is_error, at);
    }
    if (results.length || row.isMeta || row.isCompactSummary) return;
    const raw = content.filter((block) => block.type === 'text').map((block) => block.text).join('\n');
    if (raw.startsWith('[Request interrupted')) return this.endTurn(at, 'stopped');
    const command = raw.match(/<command-name>([^<]+)<\/command-name>/)?.[1];
    if (command) {
      const details = raw.match(/<command-args>([\s\S]*?)<\/command-args>/)?.[1] ?? '';
      // Built-in commands such as /usage never reach the AI, so they only count once it replies.
      this.startTurn(`${command} ${details}`.trim(), at);
      return;
    }
    const prompt = raw.replace(/<(browser_instruction|system-reminder|ide_\w+|local-command-\w+|task-notification|agent-message|pasted_content)\b[^>]*>[\s\S]*?<\/\1[^>]*>/g, '').trim();
    if (prompt && !/^<[a-z-]+[\s>]/.test(prompt) && !prompt.startsWith('[SYSTEM NOTIFICATION')) this.startTurn(prompt, at);
    else if (this.turn && raw.includes('<task-notification')) this.turn.ended = 0;
  }

  addTask(input, id) {
    if (!id) return;
    if (this.tasks.size && [...this.tasks.values()].every((task) => task.status === 'completed')) this.tasks.clear();
    this.tasks.set(String(id), { text: input.subject ?? input.description ?? 'Task', status: 'pending' });
    this.setPlan([...this.tasks.values()]);
  }

  updateTask({ taskId, status, subject }) {
    const task = this.tasks.get(String(taskId));
    if (!task) return;
    if (status === 'deleted') this.tasks.delete(String(taskId));
    else Object.assign(task, status && { status }, subject && { text: subject });
    this.setPlan([...this.tasks.values()]);
  }

  // ---------- Codex ----------

  addCodex(row) {
    const at = Date.parse(row.timestamp) || Date.now();
    const data = row.payload ?? {};
    this.updated = at;
    if (row.type === 'session_meta' || row.type === 'turn_context') {
      this.cwd = data.cwd ?? this.cwd;
      this.model = data.model ?? this.model;
    } else if (row.type === 'response_item') this.addCodexItem(data, at);
    else if (row.type === 'event_msg') this.addCodexEvent(data, at);
  }

  addCodexItem(data, at) {
    const id = data.call_id ?? data.id;
    if (data.type === 'function_call') {
      let input = {};
      try {
        input = JSON.parse(data.arguments);
      } catch { /* Show the tool without its details. */ }
      if (data.name === 'update_plan') this.setPlan((input.plan ?? []).map(({ step, status }) => ({ text: step, status })));
      else this.startCall(id, data.name, input, at);
    } else if (data.type === 'custom_tool_call') {
      const file = String(data.input ?? '').match(/\*\*\* (?:Update|Add|Delete) File: (.+)/)?.[1];
      this.startCall(id, data.name === 'apply_patch' ? 'Edit' : data.name, { file_path: file }, at);
    } else if (data.type === 'local_shell_call') {
      this.startCall(id, 'local_shell', { command: data.action?.command }, at);
    } else if (data.type === 'web_search_call') {
      this.startCall(id ?? `web-${at}`, 'WebSearch', { query: data.action?.query }, at);
      this.endCall(id ?? `web-${at}`, false, at);
    } else if (/_call_output$/.test(data.type)) {
      const text = typeof data.output === 'string' ? data.output : JSON.stringify(data.output ?? '');
      const code = text.match(/(?:exited with code|exit code:?|"exit_code":)\s*(-?\d+)/i)?.[1];
      this.endCall(id, code ? code !== '0' : /^\w+ failed: /.test(text), at);
    }
  }

  addCodexEvent(data, at) {
    const item = data.item ?? {};
    const text = () => (item.content ?? []).map((part) => part.text ?? '').join('\n');
    if (data.type === 'user_message' || (data.type === 'item_completed' && item.type === 'UserMessage')) {
      const prompt = data.message ?? text();
      // Some versions record the same message in both forms.
      if (!(this.turn && this.turn.prompt === short(prompt, 1500) && !this.turn.items.length)) this.startTurn(prompt, at);
    } else if (data.type === 'agent_message' || (data.type === 'item_completed' && item.type === 'AgentMessage')) {
      const message = data.message ?? text();
      if (this.turn?.items.findLast((entry) => entry.type === 'message')?.text !== short(message, 4000)) this.addMessage(message, at);
    } else if (data.type === 'item_completed' && item.type === 'CommandExecution') {
      this.endCall(item.id, item.exit_code ? true : /fail|declin/i.test(item.status ?? ''), at);
    } else if (data.type === 'task_complete' || data.type === 'turn_complete') this.endTurn(at, 'done');
    else if (data.type === 'turn_aborted') this.endTurn(at, 'stopped');
    else if (data.type === 'token_count' && data.info) {
      const total = data.info.total_token_usage?.output_tokens ?? 0;
      if (this.turn) this.turn.output += Math.max(0, total - (this.outputTotal ?? 0));
      this.outputTotal = total;
      this.context = data.info.last_token_usage?.input_tokens ?? 0;
      this.contextLimit = data.info.model_context_window ?? 0;
    }
  }

  // What the page shows for one request.
  view(turnId) {
    const turn = this.turns.find(({ id }) => id === turnId) ?? this.turn;
    return {
      version: this.version, app: this.app, title: this.title, project: basename(this.cwd || ''), model: this.model,
      updated: this.updated, context: this.context, contextLimit: this.contextLimit, cut: this.cut, now: Date.now(),
      turns: this.turns.map(({ id, prompt, at }) => ({ id, prompt: oneLine(prompt, 90) || 'Earlier work', at })), turn,
    };
  }
}

// ---------- Finding sessions ----------

function listFiles(dir, depth, match) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return depth ? listFiles(path, depth - 1, match) : [];
    return match.test(entry.name) ? [path] : [];
  });
}

// Reads the start and the end of a file: enough for its folder and title.
function readEdges(path, size) {
  const file = openSync(path, 'r');
  try {
    const read = (from, length) => {
      const buffer = Buffer.alloc(Math.min(length, size - from));
      readSync(file, buffer, 0, buffer.length, from);
      return buffer.toString('utf8');
    };
    return [read(0, 200_000), size > 200_000 ? read(Math.max(0, size - 200_000), 200_000) : ''];
  } finally {
    closeSync(file);
  }
}

const labels = new Map();

function label(path, app, size) {
  const known = labels.get(path);
  if (known?.title && known.cwd) return known;
  const probe = new Session(path, app);
  const [head, tail] = readEdges(path, size);
  for (const line of `${head}\n${tail}`.split('\n')) probe.addLine(line);
  const prompt = probe.turns.find((turn) => turn.prompt && !/^\/(?:usage|cost|clear|model|status)\b/.test(turn.prompt))?.prompt;
  const result = { title: probe.title || oneLine(prompt, 90), cwd: probe.cwd };
  labels.set(path, result);
  return result;
}

export function findSessions({ days = 7, limit = 25 } = {}) {
  const claude = join(process.env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), 'projects');
  const codex = join(process.env.CODEX_HOME || join(homedir(), '.codex'), 'sessions');
  const files = [
    ...listFiles(claude, 1, /\.jsonl$/).map((path) => ({ path, app: 'Claude Code' })),
    ...listFiles(codex, 3, /^rollout-.*\.jsonl$/).map((path) => ({ path, app: 'Codex' })),
  ];
  const found = [];
  const recent = files.map((file) => ({ ...file, stat: statSync(file.path) }))
    .filter(({ stat }) => Date.now() - stat.mtimeMs < days * DAY)
    .sort((a, b) => b.stat.mtimeMs - a.stat.mtimeMs);
  for (const { path, app, stat } of recent) {
    const { title, cwd } = label(path, app, stat.size);
    if (title) found.push({ id: basename(path, '.jsonl'), path, app, title, cwd, project: basename(cwd), updated: stat.mtimeMs });
    if (found.length >= limit) break;
  }
  return found;
}
