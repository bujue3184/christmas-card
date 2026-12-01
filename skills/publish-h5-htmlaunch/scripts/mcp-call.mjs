#!/usr/bin/env node
// htmlaunch-mcp stdio driver — for environments without an MCP client.
// Usage:
//   node mcp-call.mjs list_tools
//   node mcp-call.mjs account_info
//   node mcp-call.mjs deploy_site '{"site_name":"my-site","file_paths":["C:/deploy/index.html"]}'
// On Windows PowerShell, prefer passing complex args via a temp file:
//   node mcp-call.mjs deploy_site (Get-Content -Raw args.json)
// Pin the package version; bump deliberately after re-verification.
import { spawn } from 'node:child_process';

const PKG = 'htmlaunch-mcp@1.2.1';
const tool = process.argv[2];
const argsRaw = process.argv[3];
if (!tool) {
  console.error('usage: node mcp-call.mjs <toolName> [argsJSON]');
  process.exit(2);
}
let args = {};
if (argsRaw) {
  try { args = JSON.parse(argsRaw); }
  catch (e) { console.error('argsJSON parse failed: ' + e.message); process.exit(2); }
}

const isWin = process.platform === 'win32';
const child = isWin
  ? spawn(`npx -y ${PKG}`, { stdio: ['pipe', 'pipe', 'inherit'], shell: true })
  : spawn('npx', ['-y', PKG], { stdio: ['pipe', 'pipe', 'inherit'] });

let buf = '';
let nextId = 1;
function send(method, params, isNotification = false) {
  const msg = { jsonrpc: '2.0', method, params };
  if (!isNotification) msg.id = nextId++;
  child.stdin.write(JSON.stringify(msg) + '\n');
}
function done(code, msg) {
  if (msg) console.error(msg);
  try { child.kill(); } catch {}
  process.exit(code);
}
const timer = setTimeout(() => done(3, 'timeout: no complete response within 180s'), 180000);

child.stdout.on('data', (chunk) => {
  buf += chunk.toString('utf8');
  let idx;
  while ((idx = buf.indexOf('\n')) >= 0) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    let msg;
    try { msg = JSON.parse(line); } catch { continue; }
    if (msg.id === 1 && msg.result) {
      send('notifications/initialized', {}, true);
      if (tool === 'list_tools') send('tools/list', {});
      else send('tools/call', { name: tool, arguments: args });
    } else if (msg.id === 2) {
      clearTimeout(timer);
      if (msg.error) { console.log(JSON.stringify(msg.error, null, 2)); done(1); }
      const r = msg.result;
      if (tool === 'list_tools') {
        console.log(JSON.stringify((r.tools || []).map(t => ({ name: t.name, inputSchema: t.inputSchema })), null, 2));
      } else {
        const texts = (r.content || []).filter(c => c.type === 'text').map(c => c.text);
        console.log(texts.join('\n') || JSON.stringify(r, null, 2));
      }
      done(r.isError ? 1 : 0);
    }
  }
});
child.on('error', (e) => done(3, 'failed to start htmlaunch-mcp: ' + e.message));

send('initialize', {
  protocolVersion: '2024-11-05',
  capabilities: {},
  clientInfo: { name: 'htmlaunch-skill-driver', version: '1.0.0' },
});