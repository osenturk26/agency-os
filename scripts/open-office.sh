#!/usr/bin/env bash
# open-office.sh — brings the live office server up and prints its address.
#
#   open-office.sh [--open] [--force]
#
# Opening a browser is deliberately not this script's job: the desktop app has
# a preview pane, the CLI does not. The script prints the address on stdout and
# lets the caller choose. `--open` also opens the system browser, for manual use.
#
# `office_auto: "never"` in config is honoured here rather than in the skill's
# prose: the orchestrator can then call this on every run without first reading
# config, which is what gets the office on screen in the first round trip.
# `--force` overrides it — an explicit /agency-office is the user asking.
#
# Safe to run twice.
set -uo pipefail

PORT="${AGENCY_OFFICE_PORT:-4717}"
URL="http://localhost:$PORT"
HOME_DIR="${AGENCY_HOME:-$HOME/.agency}"
OFFICE="$(cd "$(dirname "${BASH_SOURCE[0]}")/../office" 2>/dev/null && pwd)"
OPEN=0
FORCE=0
for arg in "$@"; do
  [ "$arg" = "--open" ] && OPEN=1
  [ "$arg" = "--force" ] && FORCE=1
done

maybe_open() { [ "$OPEN" = 1 ] && { open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null; }; return 0; }
is_up() { curl -s -o /dev/null --max-time 2 "$URL" 2>/dev/null; }

# ── has the user turned this off? ──
if [ "$FORCE" = 0 ] && [ -f "$HOME_DIR/config.json" ]; then
  AUTO=$(python3 -I -c "
import json
try: print(json.load(open('$HOME_DIR/config.json')).get('office_auto') or '')
except Exception: print('')
" 2>/dev/null)
  if [ "$AUTO" = "never" ]; then
    echo "status: office_auto is 'never' — not starting (use --force)" >&2
    exit 0
  fi
fi

if is_up; then
  echo "$URL"
  echo "status: already running" >&2
  maybe_open
  exit 0
fi

# The office ships with the plugin, so there is nothing to find and nothing to
# install. If this file is missing the install itself is broken.
if [ -z "$OFFICE" ] || [ ! -f "$OFFICE/server.js" ]; then
  echo "status: office/server.js missing — reinstall the plugin" >&2
  exit 0
fi

mkdir -p "$HOME_DIR/events"
nohup node "$OFFICE/server.js" >"$HOME_DIR/office.log" 2>&1 &
echo $! > "$HOME_DIR/office.pid"

# wait for it to come up — curl's own retry instead of sleep
if curl -s -o /dev/null --retry 12 --retry-delay 1 --retry-connrefused --max-time 20 "$URL" 2>/dev/null; then
  echo "$URL"
  echo "status: started (pid $(cat "$HOME_DIR/office.pid"))" >&2
  maybe_open
else
  echo "status: failed to start — see $HOME_DIR/office.log" >&2
fi
exit 0
