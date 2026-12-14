#!/usr/bin/env node
/**
 * fix-frontmatter.js — repairs the frontmatter schema of project notes.
 *
 *   node fix-frontmatter.js <project-dir> [--dry]
 *
 * Repairs: confidence written in another language or casing, date format,
 * single values that should be lists, missing `tags`, leftover quotes.
 *
 * Does NOT repair — it **reports**, because inventing these would be worse
 * than leaving them: a missing `project`, a missing `agent`, a note with no
 * frontmatter at all. Those come out in the report for `00-BRIEF.md`.
 *
 * Never touches the `## My notes` section.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const C = require('./common.js');

const ROOT = process.argv[2];
const DRY = process.argv.includes('--dry');

if (!ROOT) {
  process.stderr.write('usage: fix-frontmatter.js <project-dir> [--dry]\n');
  process.exit(2);
}

// Agents write notes in the user's language, so a confidence value can arrive
// in another one. These are the ones seen in practice; anything else falls
// back to `low`, which is the safe direction to be wrong in.
const CONFIDENCE_MAP = {
  high: 'high', yuksek: 'high', 'yüksek': 'high', hoch: 'high', alta: 'high', alto: 'high',
  medium: 'medium', med: 'medium', orta: 'medium', mittel: 'medium', media: 'medium',
  low: 'low', dusuk: 'low', 'düşük': 'low', niedrig: 'low', baja: 'low', bajo: 'low',
};

/** Normalises the date formats seen in the wild to YYYY-MM-DD; null if it cannot. */
function fixDate(t) {
  if (!t) return null;
  const s = String(t).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  let m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);           // 14.12.2026
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s.match(/^(\d{4})[./](\d{1,2})[./](\d{1,2})$/);               // 2026/12/14
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  const d = new Date(s);
  // Local components, not toISOString(): a local midnight converted to UTC lands
  // on the previous day east of Greenwich, which silently shifts every date by one.
  if (!isNaN(d.getTime())) {
    return d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
  }
  return null;
}

const fixed = [];
const unfixable = [];
let untouched = 0;

for (const p of C.notes(ROOT)) {
  const raw = fs.readFileSync(p, 'utf8');
  const { fm, body } = C.split(raw);
  const short = path.relative(ROOT, p);

  if (!fm) { unfixable.push({ note: short, problem: 'no frontmatter' }); continue; }

  const changes = [];
  const next = Object.assign({}, fm);

  // confidence
  const c = String(next.confidence || '').toLowerCase();
  if (!C.CONFIDENCE.includes(c)) {
    if (CONFIDENCE_MAP[c]) {
      next.confidence = CONFIDENCE_MAP[c];
      changes.push('confidence: "' + fm.confidence + '" -> ' + next.confidence);
    } else {
      next.confidence = 'low';
      changes.push('unreadable confidence ("' + (fm.confidence || '') + '") -> low');
    }
  }

  // date
  const d = fixDate(next.date);
  if (d && d !== next.date) { changes.push('date: ' + next.date + ' -> ' + d); next.date = d; }
  if (!d) {
    const today = fixDate(new Date());
    changes.push('date was missing -> ' + today);
    next.date = today;
  }

  // lists
  for (const k of ['sources', 'tags']) {
    if (!Array.isArray(next[k])) {
      next[k] = next[k] ? C.parseList(String(next[k])) : [];
      changes.push(k + ' coerced to a list');
    }
  }

  // round must be numeric
  if (next.round !== undefined && next.round !== '' && isNaN(Number(next.round))) {
    const n = String(next.round).match(/[\d.]+/);
    if (n) { changes.push('round: "' + next.round + '" -> ' + n[0]); next.round = n[0]; }
  }

  // the ones we refuse to invent
  for (const k of ['project', 'agent', 'department']) {
    if (!next[k]) unfixable.push({ note: short, problem: 'missing field: ' + k });
  }

  if (!changes.length) { untouched++; continue; }

  fixed.push({ note: short, changes });
  if (!DRY) fs.writeFileSync(p, C.serialise(next, body), 'utf8');
}

process.stdout.write(JSON.stringify(
  { dir: ROOT, dry_run: DRY, untouched, fixed, unfixable }, null, 2) + '\n');

process.stderr.write(
  (DRY ? '[dry] ' : '') + fixed.length + ' notes repaired, '
  + untouched + ' already clean, ' + unfixable.length + ' problems not repairable\n');
