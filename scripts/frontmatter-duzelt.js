#!/usr/bin/env node
/**
 * frontmatter-duzelt.js — proje notlarının frontmatter şemasını onarır.
 *
 *   node frontmatter-duzelt.js <proje-dizini> [--kuru]
 *
 * Onardıkları: Türkçe karakterli güven değerleri (yüksek → yuksek), tarih
 * biçimi, liste olması gereken tek değerler, eksik `etiketler`, tırnak artığı.
 *
 * Onaramadıkları — uydurmaz, **raporlar**: eksik `proje`, eksik `ajan`,
 * frontmatter'ı hiç olmayan not. Bunlar `00-BRIEF.md`'ye yazılmak üzere
 * çıktıda listelenir.
 *
 * `## Notlarım` bölümüne dokunmaz.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const O = require('./ortak.js');

const KOK = process.argv[2];
const KURU = process.argv.includes('--kuru');

if (!KOK) {
  process.stderr.write('kullanım: frontmatter-duzelt.js <proje-dizini> [--kuru]\n');
  process.exit(2);
}

const GUVEN_ESLEME = {
  'yüksek': 'yuksek', 'yuksek': 'yuksek', 'high': 'yuksek',
  'orta': 'orta', 'medium': 'orta', 'med': 'orta',
  'düşük': 'dusuk', 'dusuk': 'dusuk', 'low': 'dusuk',
};

/** Gördüğü tarih biçimlerini YYYY-MM-DD'ye çevirir; çeviremezse null döner. */
function tarihDuzelt(t) {
  if (!t) return null;
  const s = String(t).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  let m = s.match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);          // 14.12.2026
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = s.match(/^(\d{4})[./](\d{1,2})[./](\d{1,2})$/);              // 2026/12/14
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  const d = new Date(s);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  return null;
}

const duzeltilen = [];
const onarilamayan = [];
let dokunulmayan = 0;

for (const p of O.notlar(KOK)) {
  const ham = fs.readFileSync(p, 'utf8');
  const { fm, govde } = O.ayir(ham);
  const kisa = path.relative(KOK, p);

  if (!fm) {
    onarilamayan.push({ not: kisa, sorun: 'frontmatter yok' });
    continue;
  }

  const degisiklikler = [];
  const yeni = Object.assign({}, fm);

  // guven
  const g = String(yeni.guven || '').toLowerCase();
  if (!O.GUVENLER.includes(g)) {
    if (GUVEN_ESLEME[g]) {
      yeni.guven = GUVEN_ESLEME[g];
      degisiklikler.push('guven: "' + fm.guven + '" → ' + yeni.guven);
    } else {
      yeni.guven = 'dusuk';
      degisiklikler.push('guven okunamadı ("' + (fm.guven || '') + '") → dusuk');
    }
  }

  // tarih
  const t = tarihDuzelt(yeni.tarih);
  if (t && t !== yeni.tarih) { degisiklikler.push('tarih: ' + yeni.tarih + ' → ' + t); yeni.tarih = t; }
  if (!t) {
    const bugun = new Date().toISOString().slice(0, 10);
    degisiklikler.push('tarih yoktu → ' + bugun);
    yeni.tarih = bugun;
  }

  // listeler
  for (const k of ['kaynaklar', 'etiketler']) {
    if (!Array.isArray(yeni[k])) {
      yeni[k] = yeni[k] ? O.listeCoz(String(yeni[k])) : [];
      degisiklikler.push(k + ' listeye çevrildi');
    }
  }

  // tur sayı olmalı
  if (yeni.tur !== undefined && yeni.tur !== '' && isNaN(Number(yeni.tur))) {
    const n = String(yeni.tur).match(/[\d.]+/);
    if (n) { degisiklikler.push('tur: "' + yeni.tur + '" → ' + n[0]); yeni.tur = n[0]; }
  }

  // uydurulamayanlar
  for (const k of ['proje', 'ajan', 'departman']) {
    if (!yeni[k]) onarilamayan.push({ not: kisa, sorun: 'eksik alan: ' + k });
  }

  if (!degisiklikler.length) { dokunulmayan++; continue; }

  duzeltilen.push({ not: kisa, degisiklikler });
  if (!KURU) fs.writeFileSync(p, O.yaz(yeni, govde), 'utf8');
}

const rapor = {
  dizin: KOK,
  kuru_calisma: KURU,
  dokunulmayan,
  duzeltilen,
  onarilamayan,
};
process.stdout.write(JSON.stringify(rapor, null, 2) + '\n');

process.stderr.write(
  (KURU ? '[kuru] ' : '') +
  duzeltilen.length + ' not düzeltildi, ' +
  dokunulmayan + ' not zaten temiz, ' +
  onarilamayan.length + ' sorun onarılamadı\n');
