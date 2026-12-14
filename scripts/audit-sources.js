#!/usr/bin/env node
/**
 * audit-sources.js — the source audit. A **script**, not an agent, because the
 * question is deterministic: "is there a source, and does the confidence label
 * match it?" needs no model judgement, and model judgement here would only add
 * noise and cost.
 *
 *   node audit-sources.js <project-dir> [--no-write]
 *
 * Output: `<project-dir>/99-Sources/SOURCE-AUDIT.md` plus a JSON summary on stdout.
 *
 * What it checks:
 *   - `confidence: high` with an empty `sources` list  → inconsistent, the worst finding
 *   - whether the URLs in `sources` are well formed
 *   - whether the body cites anything inline at all
 *   - URLs declared in frontmatter that never appear in the body
 *   - URLs in the body that are missing from frontmatter
 */
'use strict';

const fs = require('fs');
const path = require('path');
const C = require('./common.js');

const ROOT = process.argv[2];
const NO_WRITE = process.argv.includes('--no-write');

if (!ROOT) {
  process.stderr.write('usage: audit-sources.js <project-dir> [--no-write]\n');
  process.exit(2);
}

const URL_RE = /https?:\/\/[^\s)<>\]"']+/g;

function validUrl(u) {
  try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; }
  catch (_) { return false; }
}

const rows = [];
const findings = [];
const count = { high: 0, medium: 0, low: 0, unlabelled: 0 };

for (const p of C.notes(ROOT)) {
  const raw = fs.readFileSync(p, 'utf8');
  const { fm, body } = C.split(raw);
  const short = path.relative(ROOT, p);

  if (!fm) {
    findings.push({ note: short, severity: 'high', problem: 'no frontmatter — could not audit' });
    count.unlabelled++;
    continue;
  }

  const conf = C.CONFIDENCE.includes(fm.confidence) ? fm.confidence : null;
  if (conf) count[conf]++; else count.unlabelled++;

  const declared = (fm.sources || []).filter(Boolean);
  const malformed = declared.filter(u => !validUrl(u));
  const inBody = [...new Set((body.match(URL_RE) || []))];
  const inlineLinks = (body.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;

  if (conf === 'high' && declared.length === 0) {
    findings.push({ note: short, severity: 'high',
      problem: 'confidence: high but sources is empty — no primary source appears to have been fetched' });
  }
  if (conf === 'medium' && declared.length === 0 && inlineLinks === 0) {
    findings.push({ note: short, severity: 'medium',
      problem: 'confidence: medium with no sources at all — should be low' });
  }
  if (malformed.length) {
    findings.push({ note: short, severity: 'medium', problem: 'malformed URL: ' + malformed.join(', ') });
  }

  const neverCited = declared.filter(u => validUrl(u) && !body.includes(u));
  if (neverCited.length) {
    findings.push({ note: short, severity: 'low',
      problem: neverCited.length + ' source(s) in frontmatter are never cited in the body' });
  }
  const undeclared = inBody.filter(u => !declared.includes(u));
  if (undeclared.length) {
    findings.push({ note: short, severity: 'low',
      problem: undeclared.length + ' URL(s) appear in the body but are missing from sources' });
  }
  if (conf !== 'low' && inlineLinks === 0) {
    findings.push({ note: short, severity: 'medium',
      problem: 'not a single inline source link in the body — the claims are unsourced' });
  }

  rows.push({ note: short, agent: fm.agent || '?', round: fm.round || '?',
    confidence: conf || '?', sources: declared.length, inline: inlineLinks });
}

const high = findings.filter(f => f.severity === 'high').length;
const medium = findings.filter(f => f.severity === 'medium').length;
const low = findings.filter(f => f.severity === 'low').length;

const now = new Date();
const today = now.getFullYear() + '-'
  + String(now.getMonth() + 1).padStart(2, '0') + '-'
  + String(now.getDate()).padStart(2, '0');
const md = [
  '---',
  'project: ' + path.basename(ROOT),
  'agent: source-verifier',
  'department: audit',
  'round: 9',
  'date: ' + today,
  'confidence: high',
  'sources: []',
  'tags: [audit, sources]',
  '---',
  '',
  '# Source audit',
  '',
  'Produced by a script (`audit-sources.js`), not by a model. It looks at exactly',
  'one thing: **does the claim match its source?**',
  '',
  '## Summary',
  '',
  '| | Count |',
  '|---|---|',
  '| Notes audited | ' + rows.length + ' |',
  '| `confidence: high` | ' + count.high + ' |',
  '| `confidence: medium` | ' + count.medium + ' |',
  '| `confidence: low` | ' + count.low + ' |',
  '| Unlabelled / unreadable | ' + count.unlabelled + ' |',
  '| High-severity findings | ' + high + ' |',
  '| Medium | ' + medium + ' |',
  '| Low | ' + low + ' |',
  '',
  '## Notes',
  '',
  '| Note | Agent | Round | Confidence | Sources | Inline links |',
  '|---|---|---|---|---|---|',
  ...rows.map(r => '| `' + r.note + '` | ' + r.agent + ' | ' + r.round + ' | `'
    + r.confidence + '` | ' + r.sources + ' | ' + r.inline + ' |'),
  '',
  '## Findings',
  '',
];

if (!findings.length) {
  md.push("No findings. Every note's confidence label is consistent with its sources.", '');
} else {
  for (const sev of ['high', 'medium', 'low']) {
    const group = findings.filter(f => f.severity === sev);
    if (!group.length) continue;
    md.push('### ' + sev[0].toUpperCase() + sev.slice(1) + ' severity', '');
    group.forEach(f => md.push('- `' + f.note + '` — ' + f.problem));
    md.push('');
  }
}

md.push(
  '## What to do',
  '',
  "High-severity findings belong in the **\"Unverified\"** section of `00-BRIEF.md`.",
  'Either the confidence label comes down or the agent gets re-run with',
  '`/agency refresh <agent>`. This script never lowers a label on its own —',
  'that call belongs to the orchestrator.',
  '');

if (!NO_WRITE) {
  const dir = path.join(ROOT, '99-Sources');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SOURCE-AUDIT.md'), md.join('\n'), 'utf8');
}

process.stdout.write(JSON.stringify({
  dir: ROOT, audited: rows.length, count,
  findings: { high, medium, low }, detail: findings,
}, null, 2) + '\n');

process.stderr.write(rows.length + ' notes audited — high: ' + high
  + ', medium: ' + medium + ', low: ' + low + '\n');
