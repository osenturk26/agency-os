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
# Safe to run twice. If the office is not installed it exits zero — the agency
# works without it, so this must never stop a round.
set -uo pipefail

PORT="${AGENCY_OFFICE_PORT:-4717}"
URL="http://localhost:$PORT"
HOME_DIR="${AGENCY_HOME:-$HOME/.agency}"
OPEN=0
FORCE=0
for arg in "$@"; do
  [ "$arg" = "--open" ] && OPEN=1
  [ "$arg" = "--force" ] && FORCE=1
done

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

maybe_open() { [ "$OPEN" = 1 ] && { open "$URL" 2>/dev/null || xdg-open "$URL" 2>/dev/null; }; return 0; }
is_up() { curl -s -o /dev/null --max-time 2 "$URL" 2>/dev/null; }

if is_up; then
  echo "$URL"
  echo "status: already running" >&2
  maybe_open
  exit 0
fi

# ── where is the office ──
OFFICE=""
if [ -f "$HOME_DIR/config.json" ]; then
  OFFICE=$(python3 -I -c "
import json
try: print(json.load(open('$HOME_DIR/config.json')).get('office') or '')
except Exception: print('')
" 2>/dev/null)
fi

if [ -z "$OFFICE" ] || [ ! -f "$OFFICE/server.js" ]; then
  # look in the usual places: next to the plugin, home directory, Desktop
  HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
  for cand in "$HERE/../agency-office" "$HOME/agency-office" "$HOME/Desktop"/*/agency-office; do
    [ -f "$cand/server.js" ] && { OFFICE="$(cd "$cand" && pwd)"; break; }
  done
fi

if [ -z "$OFFICE" ] || [ ! -f "$OFFICE/server.js" ]; then
  echo "status: office not installed — the agency continues without it" >&2
  echo "to install: git clone https://github.com/osenturk26/agency-office.git" >&2
  exit 0
fi

# remember where we found it so we never search again
python3 -I -c "
import json
p='$HOME_DIR/config.json'
try: c=json.load(open(p))
except Exception: c={}
if c.get('office')!='$OFFICE':
    c['office']='$OFFICE'
    json.dump(c,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
" 2>/dev/null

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
