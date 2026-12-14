#!/usr/bin/env node
/**
 * agency-hook.js — turns subagent calls into events.
 *
 *   agency-hook.js started | finished | error
 *
 * This is the **primary source of timing**: not what the orchestrator claims it
 * did, but when the harness actually started an agent. The orchestrator writes
 * only the meaning (`wave_plan`).
 *
 * Start times are kept in `~/.agency/events/.open.json`, keyed by agent name,
 * so `agent_finished` can carry a duration.
 *
 * Rules: read stdin, **always exit 0**, print nothing. A hook is never allowed
 * to stop a session.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.env.AGENCY_HOME || path.join(os.homedir(), '.agency');
const OPEN = path.join(ROOT, 'events', '.open.json');
const WRITER = path.join(__dirname, '..', 'scripts', 'write-event.js');

function readJson(p, fallback) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return fallback; }
}

function writeEvent(type, fields) {
  const argv = [WRITER, type];
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    argv.push('--' + k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  }
  try {
    execFileSync(process.execPath, argv, { stdio: 'ignore', timeout: 4000 });
  } catch (_) { /* event lost; the session continues */ }
}

function main() {
  const stage = process.argv[2];
  if (!['started', 'finished', 'error'].includes(stage)) return;

  let input = '';
  try { input = fs.readFileSync(0, 'utf8'); } catch (_) { return; }

  let payload;
  try { payload = JSON.parse(input); } catch (_) { return; }

  const toolInput = payload.tool_input || {};
  const agent = toolInput.subagent_type;
  if (!agent) return;        // not a subagent call — exit quietly

  const state = readJson(path.join(ROOT, 'state.json'), {}) || {};
  const project = state.project || 'unknown';
  const round = state.round;

  fs.mkdirSync(path.join(ROOT, 'events'), { recursive: true });
  const open = readJson(OPEN, {}) || {};

  if (stage === 'started') {
    open[agent] = Date.now();
    try { fs.writeFileSync(OPEN, JSON.stringify(open), 'utf8'); } catch (_) {}
    writeEvent('agent_started', { project, round, agent });
    return;
  }

  const startedAt = open[agent];
  const duration = startedAt ? Date.now() - startedAt : null;
  delete open[agent];
  try { fs.writeFileSync(OPEN, JSON.stringify(open), 'utf8'); } catch (_) {}

  writeEvent(stage === 'error' ? 'agent_error' : 'agent_finished',
    { project, round, agent, duration_ms: duration });
}

try { main(); } catch (_) { /* swallow */ }
process.exit(0);
