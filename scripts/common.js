/**
 * common.js — the frontmatter reader shared by the two audit scripts.
 * The schema is flat: scalar fields and `[a, b]` lists. This is not a full
 * YAML parser, because the agency schema is not full YAML.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const FIELDS = ['project', 'agent', 'department', 'round', 'date', 'confidence', 'sources', 'tags'];
const CONFIDENCE = ['high', 'medium', 'low'];

/** `[a, b, c]` or a bare value → array. Strips quotes and whitespace. */
function parseList(raw) {
  const t = raw.trim();
  if (!t || t === '[]') return [];
  const inner = t.startsWith('[') ? t.slice(1, t.lastIndexOf(']')) : t;
  return inner.split(',')
    .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

/** Splits a file into frontmatter + body. Returns fm:null when there is none. */
function split(text) {
  if (!text.startsWith('---')) return { fm: null, raw: '', body: text };
  const end = text.indexOf('\n---', 3);
  if (end === -1) return { fm: null, raw: '', body: text };
  const raw = text.slice(text.indexOf('\n') + 1, end);
  const body = text.slice(end + 4).replace(/^\r?\n/, '');
  const fm = {};
  for (const line of raw.split('\n')) {
    const m = line.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    const [, k, v] = m;
    fm[k] = (k === 'sources' || k === 'tags')
      ? parseList(v)
      : v.trim().replace(/^['"]|['"]$/g, '');
  }
  return { fm, raw, body };
}

/** Serialises a frontmatter object back to text, schema order first. */
function serialise(fm, body) {
  const lines = [];
  const written = new Set();
  const put = k => {
    if (written.has(k) || fm[k] === undefined) return;
    written.add(k);
    const v = fm[k];
    lines.push(k + ': ' + (Array.isArray(v) ? '[' + v.join(', ') + ']' : v));
  };
  FIELDS.forEach(put);
  Object.keys(fm).forEach(put);   // non-schema fields are kept, pushed to the end
  return '---\n' + lines.join('\n') + '\n---\n\n' + body.replace(/^\n+/, '');
}

/** Every .md under the project directory (00-BRIEF and SOURCE-AUDIT excluded). */
function notes(root) {
  const out = [];
  (function walk(d) {
    let entries;
    try { entries = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== '.obsidian') walk(p); continue; }
      if (!e.name.endsWith('.md')) continue;
      if (e.name === '00-BRIEF.md' || e.name === 'SOURCE-AUDIT.md') continue;
      out.push(p);
    }
  })(root);
  return out.sort();
}

/** Splits off the `## My notes` section — no script ever touches it. */
function splitMyNotes(body) {
  const i = body.search(/^##\s+My notes\s*$/mi);
  return i === -1 ? { body, mine: '' } : { body: body.slice(0, i), mine: body.slice(i) };
}

module.exports = { FIELDS, CONFIDENCE, split, serialise, notes, parseList, splitMyNotes };
