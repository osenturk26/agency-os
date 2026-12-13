/**
 * ortak.js — iki denetim scriptinin paylaştığı frontmatter okuyucusu.
 * Şema düz: skaler alanlar ve `[a, b]` biçiminde listeler. Tam bir YAML
 * ayrıştırıcısı değil, çünkü ajans şeması tam YAML kullanmıyor.
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ALANLAR = ['proje', 'ajan', 'departman', 'tur', 'tarih', 'guven', 'kaynaklar', 'etiketler'];
const GUVENLER = ['yuksek', 'orta', 'dusuk'];

/** `[a, b, c]` ya da tek değer → dizi. Tırnakları ve boşlukları atar. */
function listeCoz(ham) {
  const t = ham.trim();
  if (!t || t === '[]') return [];
  const ic = t.startsWith('[') ? t.slice(1, t.lastIndexOf(']')) : t;
  return ic.split(',')
    .map(s => s.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean);
}

/** Dosyayı frontmatter + gövde olarak ayırır. Frontmatter yoksa fm:null. */
function ayir(metin) {
  if (!metin.startsWith('---')) return { fm: null, ham: '', govde: metin };
  const son = metin.indexOf('\n---', 3);
  if (son === -1) return { fm: null, ham: '', govde: metin };
  const ham = metin.slice(metin.indexOf('\n') + 1, son);
  const govde = metin.slice(son + 4).replace(/^\r?\n/, '');
  const fm = {};
  const sira = [];
  for (const satir of ham.split('\n')) {
    const m = satir.match(/^([a-zA-Z_][\w-]*):\s*(.*)$/);
    if (!m) continue;
    const [, k, v] = m;
    sira.push(k);
    fm[k] = (k === 'kaynaklar' || k === 'etiketler')
      ? listeCoz(v)
      : v.trim().replace(/^['"]|['"]$/g, '');
  }
  return { fm, ham, govde, sira };
}

/** Frontmatter nesnesini şema sırasına göre metne çevirir. */
function yaz(fm, govde) {
  const satirlar = [];
  const yazildi = new Set();
  const koy = k => {
    if (yazildi.has(k) || fm[k] === undefined) return;
    yazildi.add(k);
    const v = fm[k];
    satirlar.push(k + ': ' + (Array.isArray(v) ? '[' + v.join(', ') + ']' : v));
  };
  ALANLAR.forEach(koy);
  Object.keys(fm).forEach(koy);   // şemada olmayan alanlar korunur, sona gider
  return '---\n' + satirlar.join('\n') + '\n---\n\n' + govde.replace(/^\n+/, '');
}

/** Proje dizinindeki tüm .md dosyaları (00-BRIEF ve DENETIM hariç). */
function notlar(kok) {
  const out = [];
  (function gez(d) {
    let girdiler;
    try { girdiler = fs.readdirSync(d, { withFileTypes: true }); } catch (_) { return; }
    for (const g of girdiler) {
      const p = path.join(d, g.name);
      if (g.isDirectory()) { if (g.name !== '.obsidian') gez(p); continue; }
      if (!g.name.endsWith('.md')) continue;
      if (g.name === '00-BRIEF.md' || g.name === 'DENETIM.md') continue;
      out.push(p);
    }
  })(kok);
  return out.sort();
}

/** `## Notlarım` bölümünü gövdeden ayırır — hiçbir script buna dokunmaz. */
function notlarimAyir(govde) {
  const i = govde.search(/^##\s+Notlar[ıi]m\s*$/mi);
  return i === -1 ? { govde, notlarim: '' } : { govde: govde.slice(0, i), notlarim: govde.slice(i) };
}

module.exports = { ALANLAR, GUVENLER, ayir, yaz, notlar, listeCoz, notlarimAyir };
