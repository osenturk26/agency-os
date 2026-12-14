#!/usr/bin/env bash
# ofis-ac.sh — canlı ofis sunucusunu kaldırır ve adresini basar.
#
#   ofis-ac.sh [--ac]
#
# Tarayıcıyı açmak bu scriptin işi değil: masaüstü uygulamasında önizleme
# paneli var, CLI'da yok. Script adresi stdout'a basar, açmayı çağıran seçer.
# `--ac` verilirse sistem tarayıcısında da açar (elle kullanım için).
#
# İki kez koşmak güvenli. Ofis kurulu değilse sıfırla çıkar — ajans ofissiz
# de çalışır, bu yüzden hiçbir koşulda turu durdurmaz.
set -uo pipefail

PORT="${AJANS_OFIS_PORT:-4717}"
URL="http://localhost:$PORT"
KOK="${AJANS_KOK:-$HOME/.ajans}"
AC=0
[ "${1:-}" = "--ac" ] && AC=1

tarayicida() { [ "$AC" = 1 ] && { open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null; }; return 0; }
ayakta() { curl -s -o /dev/null --max-time 2 "$URL" 2>/dev/null; }

if ayakta; then
  echo "$URL"
  echo "durum: zaten açık" >&2
  tarayicida
  exit 0
fi

# ── ofis nerede ──
OFIS=""
if [ -f "$KOK/config.json" ]; then
  OFIS=$(python3 -I -c "
import json
try: print(json.load(open('$KOK/config.json')).get('ofis') or '')
except Exception: print('')
" 2>/dev/null)
fi

if [ -z "$OFIS" ] || [ ! -f "$OFIS/sunucu.js" ]; then
  # yaygın yerlere bak: eklentinin kardeşi, ev dizini, Masaüstü
  BURASI="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  for aday in "$BURASI/../ajans-ofis" "$HOME/ajans-ofis" "$HOME/Desktop"/*/ajans-ofis; do
    [ -f "$aday/sunucu.js" ] && { OFIS="$(cd "$aday" && pwd)"; break; }
  done
fi

if [ -z "$OFIS" ] || [ ! -f "$OFIS/sunucu.js" ]; then
  echo "durum: ofis kurulu değil — ajans ofissiz devam eder" >&2
  echo "kurmak için: git clone https://github.com/osenturk26/ajans-ofis.git" >&2
  exit 0
fi

# bulduğumuz yolu config'e yaz, bir dahakine aramayalım
python3 -I -c "
import json
p='$KOK/config.json'
try: c=json.load(open(p))
except Exception: c={}
if c.get('ofis')!='$OFIS':
    c['ofis']='$OFIS'
    json.dump(c,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
" 2>/dev/null

mkdir -p "$KOK/olaylar"
nohup node "$OFIS/sunucu.js" >"$KOK/ofis.log" 2>&1 &
echo $! > "$KOK/ofis.pid"

# açılmasını bekle — sleep yerine curl'ün yeniden denemesi
if curl -s -o /dev/null --retry 12 --retry-delay 1 --retry-connrefused --max-time 20 "$URL" 2>/dev/null; then
  echo "$URL"
  echo "durum: başlatıldı (pid $(cat "$KOK/ofis.pid"))" >&2
  tarayicida
else
  echo "durum: başlatılamadı — ayrıntı: $KOK/ofis.log" >&2
fi
exit 0
