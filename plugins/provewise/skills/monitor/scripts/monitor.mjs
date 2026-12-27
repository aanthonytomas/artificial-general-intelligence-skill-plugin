#!/usr/bin/env node
// Provewise monitor: a local page that shows what Claude Code or Codex is doing.
// It reads the session files on this computer. It uses no AI and no internet.
import { spawn } from 'node:child_process';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { Session, findSessions } from './sessions.mjs';

const HELP = `Provewise monitor: watch Claude Code or Codex work, on this computer only.

  --project <folder>   Follow the newest session of this folder
  --port <number>      Use this port (default 4177, or a free one)
  --no-open            Print the address without opening your browser

It stops by itself 10 minutes after you close the page. Press Ctrl+C to stop it now.`;

const args = process.argv.slice(2);
if (args.includes('--help')) {
  console.log(HELP);
  process.exit(0);
}
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const portOption = option('--port');
if (portOption !== undefined && !(Number(portOption) > 0 && Number(portOption) < 65536)) {
  console.error('--port must be a number from 1 to 65535.');
  process.exit(1);
}

const samePath = (path) => resolve(path || '.').replaceAll('\\', '/').toLowerCase();
const project = option('--project') ? samePath(option('--project')) : null;
const IDLE_MS = 10 * 60_000;
const LIST_MS = 3000;

const token = randomBytes(24).toString('base64url');
const page = readFileSync(new URL('./page.html', import.meta.url), 'utf8');
const open = new Map();
let list = [];
let listedAt = 0;
let lastRequest = Date.now();

function sessions() {
  if (Date.now() - listedAt > LIST_MS) {
    list = findSessions();
    listedAt = Date.now();
  }
  return list;
}

const newest = () => (project && sessions().find(({ cwd }) => samePath(cwd) === project)) || sessions()[0];

function readSession(query) {
  const choices = sessions();
  const chosen = choices.find(({ id }) => id === query.get('session')) ?? newest();
  const result = {
    chosen: chosen?.id ?? null,
    newest: newest()?.id ?? null,
    sessions: choices.map(({ id, app, title, project: name, updated }) => ({ id, app, title, project: name, updated })),
  };
  if (!chosen) return result;
  if (!open.has(chosen.id)) {
    if (open.size >= 4) open.delete(open.keys().next().value);
    open.set(chosen.id, new Session(chosen.path, chosen.app));
  }
  const session = open.get(chosen.id);
  session.refresh();
  return { ...result, view: session.view(query.get('request')) };
}

function allowed(request) {
  const given = Buffer.from(String(request.headers.authorization ?? '').replace(/^Bearer /, ''));
  const wanted = Buffer.from(token);
  return given.length === wanted.length && timingSafeEqual(given, wanted);
}

const server = createServer((request, response) => {
  const { port } = server.address();
  const send = (status, type, body, extra = {}) => {
    response.writeHead(status, {
      'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer', 'x-frame-options': 'DENY', ...extra,
    });
    response.end(body);
  };
  // Refusing other host names stops websites from reaching this page through your browser.
  if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(request.headers.host)) return send(403, 'text/plain', 'Not allowed');
  if (request.method !== 'GET') return send(405, 'text/plain', 'Not allowed');
  const url = new URL(request.url, 'http://127.0.0.1');

  if (url.pathname === '/') {
    const nonce = randomBytes(16).toString('base64');
    return send(200, 'text/html', page.replaceAll('{{nonce}}', nonce), {
      'content-security-policy':
        `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    });
  }
  if (url.pathname !== '/api/state') return send(404, 'text/plain', 'Not found');
  if (!allowed(request)) return send(401, 'application/json', '{"error":"key"}');
  lastRequest = Date.now();
  try {
    return send(200, 'application/json', JSON.stringify(readSession(url.searchParams)));
  } catch (error) {
    console.error(`Could not read a session: ${error.message}`);
    return send(500, 'application/json', '{"error":"read"}');
  }
});

function openBrowser(address) {
  const [command, ...rest] = {
    win32: ['rundll32', 'url.dll,FileProtocolHandler', address],
    darwin: ['open', address],
  }[process.platform] ?? ['xdg-open', address];
  const child = spawn(command, rest, { stdio: 'ignore', detached: true });
  child.on('error', () => console.log('Could not open a browser. Open the address above yourself.'));
  child.unref();
}

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE' && portOption === undefined && !server.retried) {
    server.retried = true;
    server.listen(0, '127.0.0.1');
    return;
  }
  console.error(error.code === 'EADDRINUSE' ? `Port ${portOption} is already in use. Choose another with --port.` : error.message);
  process.exit(1);
});

server.on('listening', () => {
  // The key after # stays in the browser and is never part of a web request's address.
  const address = `http://127.0.0.1:${server.address().port}/#${token}`;
  console.log(`Provewise monitor is open at ${address}`);
  console.log('It uses no AI, and only this computer can reach it. Press Ctrl+C to stop.');
  if (!args.includes('--no-open')) openBrowser(address);
});

server.listen(Number(portOption ?? 4177), '127.0.0.1');
setInterval(() => {
  if (Date.now() - lastRequest > IDLE_MS) process.exit(0);
}, 30_000).unref();
