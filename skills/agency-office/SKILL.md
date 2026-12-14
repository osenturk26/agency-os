---
name: agency-office
description: >
  Opens the live office view for the agency — a 3D office where each of the 35
  research agents is a character at a desk sized by its model, walking to
  meetings and taking breaks as the real run progresses. Use when the user says
  "/agency-office", "open the office", "show me the agents working", or asks to
  watch or visualise an agency run.
---

# Agency Office

Opens the live office. Each agent is a character; desk width follows the model
(`opus` widest, `haiku` narrowest); departments are told apart by shirt colour.
An agent at work sits facing its monitor, agents working together sit at the
meeting table, and an agent that has finished goes to the break area — foosball,
console, coffee, phone, or a chat in the corner — or leaves the building.

## Open it

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/open-office.sh"
```

The script brings up the server and prints the address on stdout
(`http://localhost:4717`). Then open it:

- **Desktop app:** open the address in the **preview pane**.
- **CLI:** run `open-office.sh --open` to use the system browser, or give the
  user the address.

Running it twice is safe — if the server is already up it does not start
another one.

## If the office is not installed

The script exits zero and prints the install command:

```bash
git clone https://github.com/osenturk26/agency-office.git
```

The office is a separate repository on purpose: the agency works fully without
it, and nobody should have to download a 3D scene to do research. Tell the user
the command and move on; never block anything on it.

Once cloned, the script finds it on its own — it looks next to the plugin, in
the home directory and on the Desktop, then writes the path it found into
`~/.agency/config.json` so it never has to search again.

## What it shows

The office reads `~/.agency/latest.jsonl` over SSE. Schema v1:

| Event | Meaning |
|---|---|
| `session_started` | A new round began; the panel resets |
| `wave_plan` | Who is in this wave, which department, which model, doing what |
| `agent_started` | The agent sat down at a desk |
| `agent_finished` | Done — carries `duration_ms` |
| `agent_error` | The agent failed |
| `awaiting_approval` | A decision gate; waiting on the user |
| `round_finished` | The round closed |

Timing comes from **hooks** (`PreToolUse`/`PostToolUse`, matcher `Task|Agent`),
not from the orchestrator's own account of itself. The orchestrator writes only
the meaning — `wave_plan`.

Opening it mid-run loses nothing: the server replays the events so far to any
client that connects.

## With no stream

If `latest.jsonl` does not exist, the office plays a sample scenario and says so
on the bottom line. It never presents sample data as real. The moment a real
event arrives the sample stops — the two never run at once.

## Turning it off

The agency asks once whether to open the office on every run and stores the
answer as `office_auto` in `~/.agency/config.json` (`"always"` or `"never"`).
To change it, edit that key. This skill opens the office whatever that key says
— the user asked for it directly.

To stop the server, kill the process id in `~/.agency/office.pid`.
