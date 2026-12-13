#!/usr/bin/env node
/**
 * olay-yaz.js — ajans olay akışına tek satır yazar (şema v1).
 *
 *   node olay-yaz.js <tur> --proje <slug> [--anahtar deger ...]
 *
 * Olay türleri: oturum_basladi · dalga_plani · ajan_basladi · ajan_bitti ·
 *               ajan_hata · onay_bekleniyor · tur_bitti
 *
 * İki yere yazar:
 *   ~/.ajans/olaylar/<proje>-<YYYYMMDD>.jsonl   kalıcı arşiv
 *   ~/.ajans/son.jsonl                          ofis panelinin izlediği dosya
 *
 * `oturum_basladi` son.jsonl'i sıfırlar; panel yalnızca güncel oturumu görür.
 * Bağımlılığı yok ve hiçbir koşulda sıfırdan farklı kodla çıkmaz —
 * olay yazamamak oturumu durdurmaz.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const KOK = process.env.AJANS_KOK || path.join(os.homedir(), '.ajans');
const SON = process.env.AJANS_OLAY || path.join(KOK, 'son.jsonl');

const TURLER = new Set([
  'oturum_basladi', 'dalga_plani', 'ajan_basladi', 'ajan_bitti',
  'ajan_hata', 'onay_bekleniyor', 'tur_bitti',
]);

/** `--anahtar deger` çiftlerini nesneye çevirir; JSON görünen değeri ayrıştırır. */
function argAyristir(argv) {
  const o = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const ad = argv[i].slice(2);
    const ham = argv[i + 1];
    if (ham === undefined || ham.startsWith('--')) { o[ad] = true; continue; }
    i++;
    if (/^[[{]/.test(ham.trim())) {
      try { o[ad] = JSON.parse(ham); continue; } catch (_) { /* düz metin say */ }
    }
    o[ad] = /^-?\d+(\.\d+)?$/.test(ham) ? Number(ham) : ham;
  }
  return o;
}

function gunDamgasi(d) {
  return String(d.getFullYear())
    + String(d.getMonth() + 1).padStart(2, '0')
    + String(d.getDate()).padStart(2, '0');
}

function main() {
  const tur = process.argv[2];
  if (!tur || !TURLER.has(tur)) {
    process.stderr.write(
      'kullanım: olay-yaz.js <' + [...TURLER].join('|') + '> --proje <slug> [...]\n');
    return;
  }

  const alan = argAyristir(process.argv.slice(3));
  const simdi = new Date();

  const olay = Object.assign({
    v: 1,
    olay: tur,
    zaman: simdi.toISOString(),
    proje: alan.proje || 'bilinmiyor',
  }, alan);
  delete olay.proje_;

  const satir = JSON.stringify(olay) + '\n';

  try {
    fs.mkdirSync(path.join(KOK, 'olaylar'), { recursive: true });
    const arsiv = path.join(KOK, 'olaylar', olay.proje + '-' + gunDamgasi(simdi) + '.jsonl');
    fs.appendFileSync(arsiv, satir, 'utf8');

    // Yeni oturum: panelin izlediği dosya sıfırlanır.
    if (tur === 'oturum_basladi') fs.writeFileSync(SON, satir, 'utf8');
    else fs.appendFileSync(SON, satir, 'utf8');
  } catch (e) {
    process.stderr.write('olay yazılamadı: ' + e.message + '\n');
    return; // çıkış kodu yine 0 — akış bozulsa da oturum devam eder
  }

  process.stdout.write(satir);
}

main();
