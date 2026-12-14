#!/usr/bin/env node
/**
 * write-event.js — appends one line to the agency event stream (schema v1).
 *
 *   node write-event.js <type> --project <slug> [--key value ...]
 *
 * Types: session_started · wave_plan · agent_started · agent_finished ·
 *        agent_error · awaiting_approval · round_finished
 *
 * Writes to two places:
 *   ~/.agency/events/<project>-<YYYYMMDD>.jsonl   durable archive
 *   ~/.agency/latest.jsonl                        what the office watches
 *
 * `session_started` truncates latest.jsonl, so the office only ever shows the
 * current session. This script has no dependencies and never exits non-zero —
 * failing to log an event must not stop a run.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = process.env.AGENCY_HOME || path.join(os.homedir(), '.agency');
const LATEST = process.env.AGENCY_EVENTS || path.join(ROOT, 'latest.jsonl');

const TYPES = new Set([
  'session_started', 'wave_plan', 'agent_started', 'agent_finished',
  'agent_error', 'awaiting_approval', 'round_finished',
]);

/** Turns `--key value` pairs into an object, parsing anything that looks like JSON. */
function parseArgs(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2);
    const raw = argv[i + 1];
    if (raw === undefined || raw.startsWith('--')) { o[key] = true; continue; }
    i++;
    if (/^[[{]/.test(raw.trim())) {
      try { o[key] = JSON.parse(raw); continue; } catch (_) { /* treat as text */ }
    }
    o[key] = /^-?\d+(\.\d+)?$/.test(raw) ? Number(raw) : raw;
  }
  return o;
}

function dayStamp(d) {
  return String(d.getFullYear())
    + String(d.getMonth() + 1).padStart(2, '0')
    + String(d.getDate()).padStart(2, '0');
}

function main() {
  const type = process.argv[2];
  if (!type || !TYPES.has(type)) {
    process.stderr.write(
      'usage: write-event.js <' + [...TYPES].join('|') + '> --project <slug> [...]\n');
    return;
  }

  const fields = parseArgs(process.argv.slice(3));
  const now = new Date();

  const event = Object.assign({
    v: 1,
    event: type,
    time: now.toISOString(),
    project: fields.project || 'unknown',
  }, fields);

  const line = JSON.stringify(event) + '\n';

  try {
    fs.mkdirSync(path.join(ROOT, 'events'), { recursive: true });
    const archive = path.join(ROOT, 'events', event.project + '-' + dayStamp(now) + '.jsonl');
    fs.appendFileSync(archive, line, 'utf8');

    // New session: the file the office watches starts over.
    if (type === 'session_started') fs.writeFileSync(LATEST, line, 'utf8');
    else fs.appendFileSync(LATEST, line, 'utf8');
  } catch (e) {
    process.stderr.write('could not write event: ' + e.message + '\n');
    return; // still exit 0 — a broken stream must not break the run
  }

  process.stdout.write(line);
}

main();
