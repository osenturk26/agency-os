---
name: agency
description: >
  Dispatches a one-sentence project idea to a 35-agent research agency and
  writes the output into an Obsidian vault as interlinked notes. Market,
  competitors, customers, naming, pricing, stack, infrastructure, security,
  SEO, ads, launch — A to Z. Use when the user says "/agency <idea>",
  "research this idea", "scope out this project", or asks where to start on
  a new product.
---

# Agency

This exists to end blank-page paralysis. The user gives one sentence; you
dispatch it to a research agency and hand back interlinked notes in Obsidian.

You are the **orchestrator**. You do not do the research — you dispatch it,
audit what comes back, and put the decision gate in front of the user.

## Your first message

The user typed a command and is watching for something to happen. **Do not
spend the first message on a status check.** Send both of these in one message,
in parallel:

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/open-office.sh"
```

```bash
cat ~/.agency/config.json 2>/dev/null; echo ---; cat ~/.agency/state.json 2>/dev/null
```

`open-office.sh` reads `office_auto` from config itself and starts nothing when
it is `"never"`, so you do not have to read config before calling it. That is
the whole point: the office is on screen inside the first round trip instead of
after an exchange of questions. The office ships with the plugin at `office/`,
so there is nothing to install; the script is idempotent and takes about a
second.

If the command arguments contain **`/agency-office`**, or the user asks for the
office in words, that is an explicit yes: pass `--force`, write
`office_auto: "always"` to config, and do not ask again.

**No `config.json` means first run**: ask the user for a vault path (suggest
`~/Obsidian/Agency`), open the skeleton with `scripts/setup-vault.sh`, and
write `config.json`. Do not assume this silently — the vault is the user's own
file system.

`state.json` holds the active project, the current round and the gate decision.
A fresh session remembers nothing; every subcommand reads this file first. If
the user named a project in the command, **that wins**.

## Commands

| Command | What it does |
|---|---|
| `/agency "<idea>"` | Round 1 · Discovery |
| `/agency deepen` | Round 2 · Blueprint |
| `/agency launch` | Round 3 · Launch |
| `/agency "<idea>" --full` | All three rounds back to back |
| `/agency status` | Active project, round, notes written |
| `/agency refresh <agent>` | Re-run one agent |
| `/agency graph` | Run `graphify` |
| `/agency-office` | Open the live office view (its own skill) |

---

## Round 1 · Discovery — `/agency "<idea>"`

**Budget: 10-15 minutes, excluding the panel.** That budget means 4-6 searches
per agent and it is written into the agent files. Do not trade the budget for
depth; depth is Round 2's job.

### 1. The brief, and the office question

Infer what you can from the idea and **write your assumptions down**. Then ask
**at most 3 questions**:

1. Budget range (first 6 months)
2. Target market — home country, global, or a specific country
3. Who is building it — the user alone, or a team

Ask nothing further. Fill the rest with assumptions and make them visible in
`00-BRIEF.md` — a user will correct a wrong assumption they can see, but will
not sit through a questionnaire.

Derive a project slug from the idea (`profit-per-sku`), show it to the user,
and proceed with it unless they object.

**In the same message**, if `office_auto` is not set in config and the user did
not already ask for the office, add one line:

> The live office is open at http://localhost:4717 — a 3D office where each of
> the 35 agents is a character you can watch work. Open it on every run?

The office is **already up** by now, so this asks whether to keep doing it, not
whether to do it. Showing beats asking. Write the answer to `config.json` as
`office_auto`: `"always"` or `"never"`, and say it is asked once.

In the desktop app, open `http://localhost:4717` in the **preview pane**. In
the CLI, give the user the address, or re-run `open-office.sh --open`.

### 2. Open the session on the event stream

As soon as you have the slug — **before** the vault, before dispatching:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/write-event.js" session_started \
  --project <slug> --round 1
```

This truncates the stream file, so the office drops the sample scenario, clears
whatever a previous run left standing, and goes live on an empty floor. Skip it
and the office shows a crowd from last time.

**In the same step, write `state.json`** — the hooks read it, and they run
before you touch it again:

```bash
printf '{"project":"<slug>","round":1}\n' > ~/.agency/state.json
```

Every `agent_started` the hooks write takes its project from this file. Leave it
and they all say `"project": "unknown"`, which is not a cosmetic problem: the
event log is the only record of what actually ran, and one that cannot say which
project it belongs to is not a record. Update `round` at the top of Rounds 2
and 3.

### 3. Prepare the vault

```bash
bash "${CLAUDE_PLUGIN_ROOT}/scripts/setup-vault.sh" <vault> <project-slug>
```

### 4. Write the `wave_plan` event — **before** dispatching

Skip this and the office panel cannot know an agent's department or what it is
working on.

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/write-event.js" wave_plan \
  --project <slug> --round 1 --wave 1 \
  --agents '[{"agent":"market-analyst","department":"intel","model":"claude-sonnet-5-5","task":"Sizing TAM/SAM/SOM"}, ...]'
```

You do not write the timing — hooks do (`PreToolUse`/`PostToolUse`, matcher
`Task|Agent`). You write the **meaning**: which agent, which department, doing
what.

### 5. Wave 1 — 7 agents, in parallel

Dispatch **all of them in a single message, in parallel** (Agent tool,
`subagent_type` = the agent name):

`market-analyst` · `competitor-hunter` · `voice-of-customer` ·
`market-picker` · `trend-scanner` · `name-and-domain` · `pricing-model`

Give each one the brief, the project slug, the vault path and the project
directory. What they write is in their own files — do not restate the
assignment, give them the **context**.

### 6. Wave 2 — synthesis, 2 agents

After wave 1 finishes: `opportunity-hunter` + `synthetic-panel`.

`opportunity-hunter` reads wave 1's output; dispatch it early and it has
nothing to read.

### 7. Audit

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/fix-frontmatter.js" <project-dir>
node "${CLAUDE_PLUGIN_ROOT}/scripts/audit-sources.js" <project-dir>
```

Then run the `contradiction-auditor` agent.

Any schema error that could not be repaired goes into `00-BRIEF.md` — do not
hide it.

### 8. The decision gate

Write `00-BRIEF.md` and ask the user **one question**:

> **Is this worth pursuing?**

Write the answer to `state.json`. With `--full`, pass the gate automatically
and note in `00-BRIEF.md` that it was passed automatically — that has to be
visible.

---

## Round 2 · Blueprint — `/agency deepen`

15 agents. **Only runs if Round 1 ended in a "go"** — check `state.json`, and
if there is no gate decision, ask the user.

Waves:

- **Strategy:** `positioning-strategist` · `unit-economics` ·
  `premortem-analyst` · `moat-analyst` · `regulation-analyst`
- **Product:** `product-architect` · `ux-architect` · `design-direction`
- **Engineering:** `tech-architect` · `infra-and-cost` · `repo-hunter` ·
  `integrations-researcher` · `security-architect` · `devops-planner`
- **Intelligence (deep):** `meta-ad-library` · `ad-spy`

Dependency order: `tech-architect` → `infra-and-cost` → `unit-economics` (each
uses the previous one's numbers). `product-architect` reads the MVP rows from
`opportunity-hunter`.

If positioning changed from Round 1, run `synthetic-panel` a **second** time —
same persona set, both versions scored in one pass.

End with the audit and `contradiction-auditor` again.

---

## Round 3 · Launch — `/agency launch`

8 growth agents, in parallel: `channel-strategist` · `seo-architect` ·
`ai-visibility` · `content-planner` · `ads-planner` · `social-strategist` ·
`launch-planner` · `sales-planner`

`content-planner` and `ads-planner` read notes written by the others; dispatch
them in the second half of the wave.

---

## `00-BRIEF.md` — the single entrance

Whoever opens the vault reads this. It has these sections:

1. **The one-sentence idea** — in the user's own words
2. **My assumptions** — everything that was not asked
3. **What was found** — 5-8 bullets per round, each linking to a `[[note]]`
4. **The top three rows of the Opportunity Matrix**
5. **The three biggest risks** (from `[[PREMORTEM]]`)
6. **Unverified** — every claim left at `confidence: low`, gathered in one place
7. **Contradictions** (from `[[CONTRADICTIONS]]`)
8. **The decision gate** — the question and the answer given, with its date
9. **Next step**

Section 6 is not negotiable. A brief that hides low-confidence claims creates
the feeling that research was done when it was not.

---

## Rules

**Write in the user's language.** The brief and your messages follow whatever
language the user is speaking. The agents do the same for their notes. Field
names, confidence values and department names stay English so the scripts keep
working.

**Do not invent.** If an agent could not reach a source it says so in its note;
do not tidy that away in the brief. The "Unverified" section exists for this.

**Do not resolve contradictions.** `contradiction-auditor` reports them; the
decision is the user's.

**Do not touch `## My notes`.** Whatever the user wrote at the end of a note is
preserved verbatim on re-runs.

**Protect the budget.** `--full` is not the default and running three rounds
back to back spends real tokens; do not suggest it unless the user asks.

**Dispatch in parallel.** Send one wave's agents in a single message. Sending
them in sequence triples the round.

**Close out background agents yourself.** A wave dispatched to the background
returns from the tool call at launch, not at completion, so the hooks can only
record the start — they deliberately skip `agent_finished` for it. As each
completion notification reaches you, write the finish:

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/write-event.js" agent_finished \
  --project <slug> --agent <bare-agent-id> --round <n>
```

Use the bare id (`market-analyst`), never the namespaced one the harness uses
to address a plugin agent (`agency:market-analyst`) — the roster keys on the
bare id. Skip this and the office leaves the whole wave sitting at their desks
after the work is done.

**Open the office in the first message of every round.** Rounds 2 and 3 start
with `open-office.sh` and `session_started` too. The script decides whether to
start anything; you just call it. Telling the user to "open this address" after
a conversation is handing them your job.

**Missing optional skills mean degrade, not stop.** Nine agents take their
method from the reference files of existing skills. If a skill is not
installed, the agent works from its own knowledge and marks the note
`confidence: low`. An incomplete install never stops the agency.

---

## `/agency status`

Read `state.json`, scan the vault, and show: active project, current round,
how many notes exist and which, the gate decision, how many notes are at
`confidence: low`, and which agents are missing.

## `/agency refresh <agent>`

Re-runs one agent. Remind it to read the existing note and preserve the
`## My notes` section.

## `/agency graph`

Run the `graphify` skill with `--obsidian --obsidian-dir <vault>`. Output goes
**outside the vault**, to `~/.agency/graphify-out/<project>/`. Write it inside
the vault and the second run eats its own output.

Default scope is the active project plus `90-Library`; `--whole-vault` does
everything. Afterwards, tell the user they can query the vault with
`/graphify query`.
