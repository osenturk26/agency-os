#!/usr/bin/env node
/**
 * kaynak-denetle.js — kaynak denetimi. Ajan değil **script**, çünkü bu iş
 * deterministik: "kaynak var mı, güven etiketi tutarlı mı" sorusuna bakmak
 * için model yargısına ihtiyaç yok ve model yargısı burada sadece gürültü
 * üretirdi.
 *
 *   node kaynak-denetle.js <proje-dizini> [--yazma]
 *
 * Çıktı: `<proje-dizini>/99-Kaynaklar/DENETIM.md` + stdout'a JSON özet.
 *
 * Baktıkları:
 *   - `guven: yuksek` ama `kaynaklar` boş  → tutarsız, en ağır bulgu
 *   - `kaynaklar` içindeki URL'ler geçerli mi
 *   - gövdede satır içi kaynak bağlantısı var mı
 *   - frontmatter'da listelenip gövdede hiç geçmeyen URL
 *   - gövdede geçip frontmatter'da listelenmeyen URL
 */
'use strict';

const fs = require('fs');
const path = require('path');
const O = require('./ortak.js');

const KOK = process.argv[2];
const YAZMA = process.argv.includes('--yazma');

if (!KOK) {
  process.stderr.write('kullanım: kaynak-denetle.js <proje-dizini> [--yazma]\n');
  process.exit(2);
}

const URL_RE = /https?:\/\/[^\s)<>\]"']+/g;

function gecerliUrl(u) {
  try { const x = new URL(u); return x.protocol === 'http:' || x.protocol === 'https:'; }
  catch (_) { return false; }
}

const satirlar = [];
const bulgular = [];
const sayim = { yuksek: 0, orta: 0, dusuk: 0, etiketsiz: 0 };

for (const p of O.notlar(KOK)) {
  const ham = fs.readFileSync(p, 'utf8');
  const { fm, govde } = O.ayir(ham);
  const kisa = path.relative(KOK, p);

  if (!fm) {
    bulgular.push({ not: kisa, agirlik: 'agir', sorun: 'frontmatter yok — denetlenemedi' });
    sayim.etiketsiz++;
    continue;
  }

  const guven = O.GUVENLER.includes(fm.guven) ? fm.guven : null;
  if (guven) sayim[guven]++; else { sayim.etiketsiz++; }

  const beyan = (fm.kaynaklar || []).filter(Boolean);
  const bozuk = beyan.filter(u => !gecerliUrl(u));
  const govdedeki = [...new Set((govde.match(URL_RE) || []))];
  const satirIciBaglanti = (govde.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;

  if (guven === 'yuksek' && beyan.length === 0) {
    bulgular.push({ not: kisa, agirlik: 'agir',
      sorun: 'guven: yuksek ama kaynaklar boş — birincil kaynak çekilmemiş görünüyor' });
  }
  if (guven === 'orta' && beyan.length === 0 && satirIciBaglanti === 0) {
    bulgular.push({ not: kisa, agirlik: 'orta',
      sorun: 'guven: orta ama hiç kaynak yok — dusuk olmalı' });
  }
  if (bozuk.length) {
    bulgular.push({ not: kisa, agirlik: 'orta',
      sorun: 'geçersiz URL: ' + bozuk.join(', ') });
  }

  const govdedeYok = beyan.filter(u => gecerliUrl(u) && !govde.includes(u));
  if (govdedeYok.length) {
    bulgular.push({ not: kisa, agirlik: 'hafif',
      sorun: govdedeYok.length + ' kaynak frontmatter\'da var ama gövdede hiç atıf yok' });
  }
  const beyanEdilmeyen = govdedeki.filter(u => !beyan.includes(u));
  if (beyanEdilmeyen.length) {
    bulgular.push({ not: kisa, agirlik: 'hafif',
      sorun: beyanEdilmeyen.length + ' URL gövdede geçiyor ama kaynaklar listesinde yok' });
  }
  if (guven !== 'dusuk' && satirIciBaglanti === 0) {
    bulgular.push({ not: kisa, agirlik: 'orta',
      sorun: 'gövdede tek bir satır içi kaynak bağlantısı yok — iddialar kaynaksız' });
  }

  satirlar.push({
    not: kisa, ajan: fm.ajan || '?', tur: fm.tur || '?', guven: guven || '?',
    kaynak: beyan.length, satirIci: satirIciBaglanti,
  });
}

const agir = bulgular.filter(b => b.agirlik === 'agir').length;
const orta = bulgular.filter(b => b.agirlik === 'orta').length;
const hafif = bulgular.filter(b => b.agirlik === 'hafif').length;

const bugun = new Date().toISOString().slice(0, 10);
const md = [
  '---',
  'proje: ' + (satirlar[0] ? '' : '') + path.basename(KOK),
  'ajan: kaynak-dogrulayici',
  'departman: denetim',
  'tur: 9',
  'tarih: ' + bugun,
  'guven: yuksek',
  'kaynaklar: []',
  'etiketler: [denetim, kaynak]',
  '---',
  '',
  '# Kaynak denetimi',
  '',
  'Bu not bir script tarafından üretildi (`kaynak-denetle.js`), model tarafından değil.',
  'Baktığı tek şey var: **iddia ile kaynak tutuyor mu.**',
  '',
  '## Özet',
  '',
  '| | Adet |',
  '|---|---|',
  '| Denetlenen not | ' + satirlar.length + ' |',
  '| `guven: yuksek` | ' + sayim.yuksek + ' |',
  '| `guven: orta` | ' + sayim.orta + ' |',
  '| `guven: dusuk` | ' + sayim.dusuk + ' |',
  '| Etiketsiz / okunamayan | ' + sayim.etiketsiz + ' |',
  '| Ağır bulgu | ' + agir + ' |',
  '| Orta bulgu | ' + orta + ' |',
  '| Hafif bulgu | ' + hafif + ' |',
  '',
  '## Notlar',
  '',
  '| Not | Ajan | Tur | Güven | Kaynak | Satır içi bağlantı |',
  '|---|---|---|---|---|---|',
  ...satirlar.map(s => '| `' + s.not + '` | ' + s.ajan + ' | ' + s.tur + ' | `' + s.guven
    + '` | ' + s.kaynak + ' | ' + s.satirIci + ' |'),
  '',
  '## Bulgular',
  '',
];

if (!bulgular.length) {
  md.push('Bulgu yok. Her notun güven etiketi kaynak durumuyla tutarlı.', '');
} else {
  for (const a of ['agir', 'orta', 'hafif']) {
    const k = bulgular.filter(b => b.agirlik === a);
    if (!k.length) continue;
    md.push('### ' + { agir: 'Ağır', orta: 'Orta', hafif: 'Hafif' }[a], '');
    k.forEach(b => md.push('- `' + b.not + '` — ' + b.sorun));
    md.push('');
  }
}

md.push(
  '## Ne yapılmalı',
  '',
  'Ağır bulgular `00-BRIEF.md`\'nin **"Doğrulanmadı"** bölümüne girer.',
  'Güven etiketi düşürülmeli ya da ajan `/ajans yenile <ajan>` ile yeniden',
  'koşturulmalı. Bu script etiketi kendi kendine düşürmez — kararı orkestratör verir.',
  '');

if (!YAZMA) {
  const hedef = path.join(KOK, '99-Kaynaklar');
  fs.mkdirSync(hedef, { recursive: true });
  fs.writeFileSync(path.join(hedef, 'DENETIM.md'), md.join('\n'), 'utf8');
}

process.stdout.write(JSON.stringify({
  dizin: KOK, denetlenen: satirlar.length, sayim,
  bulgu: { agir, orta, hafif }, bulgular,
}, null, 2) + '\n');

process.stderr.write(satirlar.length + ' not denetlendi — ağır: ' + agir
  + ', orta: ' + orta + ', hafif: ' + hafif + '\n');
