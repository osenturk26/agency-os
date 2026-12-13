#!/usr/bin/env node
/**
 * ajans-hook.js — Task çağrılarını olay akışına çeviren hook işleyicisi.
 *
 *   ajans-hook.js basladi | bitti | hata
 *
 * Zamanlamanın **birincil kaynağı** budur: orkestratörün kendi beyanı değil,
 * harness'ın gerçekten ne zaman ajan başlattığı. Orkestratör yalnızca anlamı
 * (`dalga_plani`) yazar.
 *
 * Başlangıç zamanları `~/.ajans/olaylar/.acik.json` içinde ajan adıyla tutulur;
 * `ajan_bitti` olayına süreyi buradan koyar.
 *
 * Kurallar: stdin'i okur, **her koşulda 0 ile çıkar**, hiçbir şey yazdırmaz.
 * Bir hook'un oturumu durdurmasına izin verilmez.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const KOK = process.env.AJANS_KOK || path.join(os.homedir(), '.ajans');
const ACIK = path.join(KOK, 'olaylar', '.acik.json');
const YAZ = path.join(__dirname, '..', 'scripts', 'olay-yaz.js');

function oku(p, varsayilan) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (_) { return varsayilan; }
}

function durum() {
  try {
    return oku(path.join(KOK, 'durum.json'), {}) || {};
  } catch (_) { return {}; }
}

function olayYaz(tur, alanlar) {
  const argv = [YAZ, tur];
  for (const [k, v] of Object.entries(alanlar)) {
    if (v === undefined || v === null) continue;
    argv.push('--' + k, typeof v === 'object' ? JSON.stringify(v) : String(v));
  }
  try {
    execFileSync(process.execPath, argv, { stdio: 'ignore', timeout: 4000 });
  } catch (_) { /* olay yazılamadı; oturum devam eder */ }
}

function main() {
  const asama = process.argv[2];
  if (!['basladi', 'bitti', 'hata'].includes(asama)) return;

  let girdi = '';
  try { girdi = fs.readFileSync(0, 'utf8'); } catch (_) { return; }

  let p;
  try { p = JSON.parse(girdi); } catch (_) { return; }

  const gi = p.tool_input || {};
  const ajan = gi.subagent_type;
  if (!ajan) return;                       // Task değilse ya da ajan adı yoksa sessizce çık

  const d = durum();
  const proje = d.proje || 'bilinmiyor';
  const turNo = d.tur;

  fs.mkdirSync(path.join(KOK, 'olaylar'), { recursive: true });
  const acik = oku(ACIK, {}) || {};

  if (asama === 'basladi') {
    acik[ajan] = Date.now();
    try { fs.writeFileSync(ACIK, JSON.stringify(acik), 'utf8'); } catch (_) {}
    olayYaz('ajan_basladi', { proje, tur: turNo, ajan });
    return;
  }

  const baslangic = acik[ajan];
  const sure = baslangic ? Date.now() - baslangic : null;
  delete acik[ajan];
  try { fs.writeFileSync(ACIK, JSON.stringify(acik), 'utf8'); } catch (_) {}

  if (asama === 'hata') {
    olayYaz('ajan_hata', { proje, tur: turNo, ajan, sure_ms: sure });
  } else {
    olayYaz('ajan_bitti', { proje, tur: turNo, ajan, sure_ms: sure });
  }
}

try { main(); } catch (_) { /* yut */ }
process.exit(0);
