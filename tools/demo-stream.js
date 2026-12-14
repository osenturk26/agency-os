#!/usr/bin/env node
/**
 * demo-stream.js — plays a whole three-round agency run into the office.
 *
 *   node tools/demo-stream.js [--speed 1] [--project demo] [--loop]
 *
 * For demos, screenshots and video. **No research happens and no notes are
 * written** — this only writes the event stream. What you watch is the real
 * office reading the real schema, so nothing about the rendering is faked; the
 * work behind it is.
 *
 * Use it to record the office without paying for 34 agents, or to see a change
 * to the scene under a full floor instead of the seven agents a Round 1 gives
 * you. For a real run, the orchestrator writes these same events as it goes.
 *
 * `--speed 2` halves every delay. At speed 1 the whole thing runs about two and
 * a quarter minutes, which is the honest pace of a floor filling up and is what
 * you want when you are inspecting a change to the scene. For video, `--speed 2`
 * brings it to roughly a minute — about as long as anything survives in a feed.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i === -1 ? fallback : args[i + 1];
};
const SPEED = Math.max(0.1, parseFloat(flag('speed', '1')) || 1);
const PROJECT = flag('project', 'ad-audit-panel');
const LOOP = args.includes('--loop');

const HOME = process.env.AGENCY_HOME || path.join(os.homedir(), '.agency');
const LATEST = path.join(HOME, 'latest.jsonl');

function emit(event, fields, truncate) {
  const line = JSON.stringify(Object.assign(
    { v: 1, event, time: new Date().toISOString(), project: PROJECT }, fields)) + '\n';
  fs.mkdirSync(HOME, { recursive: true });
  if (truncate) fs.writeFileSync(LATEST, line, 'utf8');
  else fs.appendFileSync(LATEST, line, 'utf8');
}

const sleep = ms => new Promise(r => setTimeout(r, ms / SPEED));

// ── the roster, by the round that actually dispatches it ──────────────────────
const R1A = [
  ['market-analyst', 'intel', 'TAM/SAM/SOM ölçüyor'],
  ['competitor-hunter', 'intel', 'rakip panelleri profilliyor'],
  ['voice-of-customer', 'intel', 'forumlardan şikayet topluyor'],
  ['market-picker', 'intel', 'dokuz ülkeyi skorluyor'],
  ['trend-scanner', 'intel', 'zamanlamayı okuyor'],
  ['name-and-domain', 'intel', 'alan adı müsaitliği bakıyor'],
  ['pricing-model', 'intel', 'değer metriğini çıkarıyor'],
];
const R1B = [
  ['opportunity-hunter', 'intel', 'boşlukları şikayetlerle eşleştiriyor'],
  ['synthetic-panel', 'intel', 'yüz kişilik panele soruyor'],
];
const R2 = [
  ['positioning-strategist', 'strategy', 'tek cümleyi sıkıştırıyor'],
  ['unit-economics', 'strategy', 'CAC ve LTV modelliyor'],
  ['premortem-analyst', 'strategy', 'başarısızlığı geriye yazıyor'],
  ['moat-analyst', 'strategy', 'neyin koruduğunu arıyor'],
  ['regulation-analyst', 'strategy', 'KVKK ve GDPR yükünü çıkarıyor'],
  ['product-architect', 'product', 'MVP kapsamını kesiyor'],
  ['ux-architect', 'product', 'ilk değere giden yolu kısaltıyor'],
  ['design-direction', 'product', 'tipografi ve rengi bağlıyor'],
  ['tech-architect', 'tech', 'yığın kararını gerekçelendiriyor'],
  ['infra-and-cost', 'tech', 'üç ölçekte aylık maliyet'],
  ['repo-hunter', 'tech', 'lisansıyla hazır repo arıyor'],
  ['integrations-researcher', 'tech', 'Meta ve Google API limitleri'],
  ['security-architect', 'tech', 'tehdit modelini kuruyor'],
  ['devops-planner', 'tech', 'boru hattını ölçekliyor'],
  ['meta-ad-library', 'intel', 'rakip reklamlarını çekiyor'],
  ['ad-spy', 'intel', 'Google Transparency taraması'],
];
const R3 = [
  ['channel-strategist', 'growth', 'ilk yüz müşteri nereden'],
  ['seo-architect', 'growth', 'hub-and-spoke mimarisi'],
  ['ai-visibility', 'growth', 'ChatGPT ve Perplexity görünürlüğü'],
  ['content-planner', 'growth', 'ilk on iki hafta'],
  ['ads-planner', 'growth', 'test bütçesi ve açılar'],
  ['social-strategist', 'growth', 'platform seçip gerisini eliyor'],
  ['launch-planner', 'growth', 'gün gün lansman'],
  ['sales-planner', 'growth', 'ilgiden ödemeye giden yol'],
];

const plan = (list) => list.map(([agent, department, task]) => ({ agent, department, task }));

async function wave(round, n, label, department, list, opts = {}) {
  emit('wave_plan', { round, wave: n, label, department, meeting: !!opts.meeting, agents: plan(list) });
  await sleep(900);
  for (const [agent] of list) {
    emit('agent_started', { round, agent });
    await sleep(opts.stagger || 420);
  }
  await sleep(opts.hold || 5200);
  // Finish them out of order — a wave never comes back in the order it left.
  const order = list.map((x, i) => i).sort(() => Math.random() - 0.5);
  for (const i of order) {
    const [agent] = list[i];
    if (opts.failing === agent) emit('agent_error', { round, agent, error: 'kaynak isteği reddetti' });
    else emit('agent_finished', { round, agent, duration_ms: 24000 + Math.floor(Math.random() * 90000) });
    await sleep(opts.drain || 620);
  }
}

async function run() {
  emit('session_started', { round: 1 }, true);
  await sleep(1400);

  await wave(1, 1, 'Wave 1 — 7 agents', 'Intelligence', R1A, { hold: 6400 });
  await wave(1, 2, 'Wave 2 — synthesis', 'Intelligence', R1B, { meeting: true, hold: 5200 });

  emit('awaiting_approval', { round: 1, question: 'Bu iş kovalanmaya değer mi?' });
  await sleep(2600);
  emit('round_finished', { round: 1, notes: 11 });
  await sleep(1800);

  emit('session_started', { round: 2 });
  await sleep(900);
  await wave(2, 1, 'Round 2 — strategy & product', 'Strategy', R2.slice(0, 8), { meeting: true, stagger: 330, hold: 6000, drain: 480 });
  await wave(2, 2, 'Round 2 — engineering', 'Engineering', R2.slice(8), { stagger: 330, hold: 6000, drain: 480, failing: 'ad-spy' });
  emit('round_finished', { round: 2, notes: 16 });
  await sleep(1600);

  emit('session_started', { round: 3 });
  await sleep(900);
  await wave(3, 1, 'Round 3 — launch', 'Growth', R3, { stagger: 360, hold: 6200, drain: 520 });

  await wave(3, 2, 'Audit', 'Audit', [['contradiction-auditor', 'audit', 'çelişkileri topluyor']], { hold: 4200 });
  emit('round_finished', { round: 3, notes: 40 });
}

(async () => {
  do { await run(); if (LOOP) await sleep(3000); } while (LOOP);
})();
