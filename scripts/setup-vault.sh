#!/usr/bin/env bash
# setup-vault.sh — opens the Obsidian vault skeleton into a target directory.
#
#   setup-vault.sh <vault-path> [project-slug]
#
# `templates/vault/` is the single source of the skeleton; this script copies it.
# It uses `cp -Rn`, so it never overwrites an existing file and is safe to re-run.
set -euo pipefail

VAULT="${1:?usage: setup-vault.sh <vault-path> [project-slug]}"
PROJECT="${2:-}"
HOME_DIR="${AGENCY_HOME:-$HOME/.agency}"
TPL="$(cd "$(dirname "${BASH_SOURCE[0]}")/../templates" && pwd)"

VAULT="${VAULT/#\~/$HOME}"

mkdir -p "$VAULT"
cp -Rn "$TPL/vault/." "$VAULT/" 2>/dev/null || true
find "$VAULT" -name '.gitkeep' -delete 2>/dev/null || true

if [ -n "$PROJECT" ]; then
  P="$VAULT/00-Projects/$PROJECT"
  mkdir -p "$P"
  cp -Rn "$TPL/project-skeleton/." "$P/" 2>/dev/null || true
  find "$P" -name '.gitkeep' -delete 2>/dev/null || true
  echo "project directory: $P"
fi

mkdir -p "$HOME_DIR/events" "$HOME_DIR/graphify-out"

# Write config.json only if it is missing — the user's own settings win.
if [ ! -f "$HOME_DIR/config.json" ]; then
  cat > "$HOME_DIR/config.json" <<JSON
{
  "vault": "$VAULT",
  "model_profile": "balanced",
  "panel": { "install": null, "embeddings": null },
  "graphify_out": "$HOME_DIR/graphify-out"
}
JSON
  echo "config written: $HOME_DIR/config.json"
fi

echo "vault ready: $VAULT"
