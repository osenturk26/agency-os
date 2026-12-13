#!/usr/bin/env bash
# kur-vault.sh — Obsidian vault iskeletini hedef dizine açar.
#
#   kur-vault.sh <vault-yolu> [proje-slug]
#
# İskeletin tek kaynağı `templates/vault/`; bu script onu kopyalar.
# `cp -Rn` kullanır: var olan dosyanın üzerine yazmaz, ikinci kez koşmak güvenlidir.
set -euo pipefail

VAULT="${1:?kullanım: kur-vault.sh <vault-yolu> [proje-slug]}"
PROJE="${2:-}"
KOK="${AJANS_KOK:-$HOME/.ajans}"
SABLON="$(cd "$(dirname "${BASH_SOURCE[0]}")/../templates" && pwd)"

VAULT="${VAULT/#\~/$HOME}"

mkdir -p "$VAULT"
cp -Rn "$SABLON/vault/." "$VAULT/" 2>/dev/null || true
find "$VAULT" -name '.gitkeep' -delete 2>/dev/null || true

if [ -n "$PROJE" ]; then
  P="$VAULT/00-Projeler/$PROJE"
  mkdir -p "$P"
  cp -Rn "$SABLON/proje-iskeleti/." "$P/" 2>/dev/null || true
  find "$P" -name '.gitkeep' -delete 2>/dev/null || true
  echo "proje dizini: $P"
fi

mkdir -p "$KOK/olaylar" "$KOK/graphify-out"

# config.json yoksa yaz; varsa dokunma — kullanıcının ayarı kazanır.
if [ ! -f "$KOK/config.json" ]; then
  cat > "$KOK/config.json" <<JSON
{
  "vault": "$VAULT",
  "model_profili": "dengeli",
  "panel": { "kurulum": null, "embeddings": null },
  "graphify_out": "$KOK/graphify-out"
}
JSON
  echo "config yazıldı: $KOK/config.json"
fi

echo "vault hazır: $VAULT"
