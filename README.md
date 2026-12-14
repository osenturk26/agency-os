# Agency

A Claude Code plugin that takes a one-sentence project idea, hands it to a
35-agent research agency, and writes the result into an Obsidian vault as
interlinked notes.

It exists for one problem: **the blank page.** You have an idea. What's the
market worth, who's already there, what do their customers complain about,
which country do you start in, what do you call it, what do you charge, what do
you build it with, what does it cost to run, where do the first hundred
customers come from? Each question is a day of work, and the first one is the
one you never start.

```
/agency "a tool that turns bank statements into monthly cash-flow reports for small shops"
```

Fifteen minutes later your vault has forty notes, every claim carrying its
source, every unverified claim gathered in one place where you can see it.

And while it runs, you can watch it happen.

![The agency office: agents at their desks, four in a meeting, one at the foosball table, one in error](docs/images/office.jpg)

*Round 1 of a real run. Four agents at desks, four at the meeting table, three
have finished and left, and `ad-spy` hit a wall — the roster on the right says
so rather than hiding it. Not a simulation: see [the live office](#the-live-office).*

## What it is not

It is **not** a decision. It is a floor to stand on. Round 1 ends at a decision
gate and asks you a question; the answer is yours.

It also does not pretend. An agent that could not reach a source says so in its
own note, that note's confidence drops, and the claim is listed under
"Unverified" in the brief. A blank line tells the truth about what you know.
A plausible table nobody can check does not.

## What you need

- **Claude Code** — this is a plugin for it
- **Node 18+** — the scripts and the office server; no npm install, no dependencies
- **Obsidian** — optional. The output is plain Markdown with `[[wiki links]]`, so it reads fine in any editor; Obsidian is what makes the graph worth looking at.

`python3` is used if it is there, to read and write `~/.agency/config.json`.
Without it everything still runs — the office just re-finds itself each time
instead of remembering where it lives.

## Install

```bash
claude plugin marketplace add osenturk26/agency-os
```

```bash
claude plugin install agency@agency-os
```

Then, in any Claude Code session:

```
/agency "your idea, in one sentence"
```

On the first run it asks where your vault should go, opens the skeleton there,
and asks once whether to open the live office (below). Nothing else is asked
that it can work out for itself.

## The three rounds

| Round | Command | Agents | What you get |
|---|---|---|---|
| 1 · Discovery | `/agency "<idea>"` | 9 | Market size, competitor cards, customer voice, country score, trends, name and domain, pricing, opportunity matrix, synthetic panel |
| 2 · Blueprint | `/agency deepen` | 16 | Positioning, unit economics, premortem, defensibility, regulation, MVP scope, screens, visual language, stack, infrastructure cost, repos, integrations, security, DevOps, competitor ads |
| 3 · Launch | `/agency launch` | 8 | Channels, SEO architecture, AI visibility, content calendar, ads plan, social, launch plan, sales |

Round 1 is about 10–15 minutes. Each round ends with a deterministic source
audit and a contradiction report.

## What a note looks like

Every note carries the same frontmatter, and the agency's whole value is in
those fields: they are what the audit script reads and what makes the vault
queryable later.

```markdown
---
project: profit-per-sku
agent: competitor-hunter
department: intel
round: 1
date: 2026-12-14
confidence: medium
sources: [https://trueprofit.io/pricing, https://www.g2.com/products/trueprofit/reviews]
tags: [competitor, pricing]
---

# TrueProfit

## Positioning sentence
## Pricing
## Strengths
## Weaknesses
## Quotes from customer reviews
## What this means for us
## My notes
```

`confidence` is the honest part. `high` means the agent fetched the primary
page and the claim is on it; `medium` means a search snippet or a reasonable
inference; `low` means model knowledge, or the source would not load. One label
per note, set by its **weakest** critical claim — and every `low` in the project
is collected into one section of `00-BRIEF.md` so you can see exactly how much
of this you should trust.

## How the pieces fit

| Piece | What it is | Why it is that |
|---|---|---|
| `skills/agency` | The orchestrator | It dispatches and audits. It does no research itself, so it never has an opinion to defend |
| `agents/*.md` | 34 agent definitions | Plain files. Claude Code discovers them; nothing registers them |
| `hooks/` | Timing | Hooks on the subagent tool record when agents actually started and finished — not what the orchestrator claims it did |
| `scripts/` | The deterministic work | Frontmatter repair and the source audit are scripts. Those questions have right answers, and a model would only add cost and variance |
| `templates/` | The vault skeleton | Copied with `cp -Rn`, so re-running never overwrites your files |
| `office/` | The live office | A 3D view of the run, driven by the same event stream. Static files and one Node server — no build step, no dependencies |

## The agency floor

Six departments, 34 agents and one script.

- **Intelligence (11)** — market, competitors, customers, countries, trends, naming, pricing, the opportunity matrix, the synthetic panel, and two ad-archive researchers
- **Strategy (5)** — positioning, unit economics, premortem, defensibility, regulation
- **Product & Brand (3)** — MVP scope, screens, visual language
- **Engineering (6)** — stack, infrastructure and cost, repos, integrations, security, DevOps
- **Growth (8)** — channels, SEO, AI visibility, content, ads, social, launch, sales
- **Audit (2)** — the contradiction auditor, and `audit-sources.js`

Five agents run on `opus`, the ones doing synthesis and judgement: the
opportunity matrix, positioning, the premortem, the technical architecture, and
the contradiction audit. Twenty-six run on `sonnet`, three on `haiku` — the
mechanical collectors. The source audit is a **script**, not an agent: "is there
a source, and does the confidence label match it?" needs no model judgement,
and model judgement there would only add cost and noise.

## Two things worth knowing about

**The Opportunity Matrix.** It does no fresh research. It intersects the
competitor cards with the customer complaints and turns each gap into something
you could build, scored and typed: `MVP`, `Positioning`, `Roadmap`, or `Trap`.
`Trap` is the valuable one — the competitor left that out **on purpose**, and
copying it is a mistake. The note also carries a reverse section, *what they
will use against us*, because a one-sided matrix is a sales pitch.

**The synthetic panel.** 50–100 generated personas are asked whether they would
buy, and their free-text answers are scored onto a Likert scale by semantic
similarity (SSR, [arXiv 2510.08338](https://arxiv.org/abs/2510.08338), PyMC Labs
and Colgate-Palmolive). Across 57 surveys and 9,300 people it reaches 90% of
human test-retest reliability, far better than asking a model to rate something
1–5 directly. The note states its own limits at the top: it is wrong about
products that sell on identity, and 50 synthetic CFOs are not worth five real
ones. It needs an embeddings provider; without one the panel is skipped, the
note says so, and the agency carries on.

## The live office

```
/agency-office
```

A 3D office where each of the 35 agents is a character: desk width follows the
model, departments differ by shirt colour, agents at work sit facing a monitor,
agents working together sit at the meeting table, and an agent that has finished
goes to the foosball table, the console, the coffee counter — or leaves the
building.

It reads a real event stream, not a simulation. Timing comes from Claude Code
**hooks** on the subagent tool, so what you watch is what actually ran. Open it
mid-round and it replays what it missed. With no stream it plays a sample
scenario and says so on the bottom line; the moment a real event arrives the
sample stops.

![Clicking an agent: its department, model, desk size, state and current task](docs/images/office-detail.jpg)

Click a figure, or a row in the roster, and it tells you which department it
belongs to, which model it runs on, how wide its desk is, and the one line of
work it is doing right now.

It ships with the plugin at `office/` — static files plus a small Node server,
no build step and no dependencies. three.js is vendored (MIT, `office/vendor/`);
everything in the room is generated in code, so there are no model files and
nothing to download. The agency runs fine without ever opening it.

## The vault

```
00-Projects/<project>/
  00-BRIEF.md           the single entrance
  10-Market/            sizing, competitors/, customer voice, countries, trends, ads, regulation
  20-Product/           name, pricing, positioning, unit economics, MVP, screens, visual language
  30-Tech/              stack, infrastructure, repos, integrations, security, DevOps
  40-Marketing/         channels, SEO, AI visibility, content, ads, social, launch, sales
  50-Decisions/         premortem, contradictions
  99-Sources/           SOURCE-AUDIT.md
90-Library/             what outlives one project: countries, stacks, competitors, regulation
```

Agents check `90-Library/` before researching anything. A note newer than 90
days is cited rather than re-researched; an older one still counts, but
confidence drops a level. The second project is cheaper than the first.

Every note ends with a `## My notes` section. It belongs to you, and re-runs
preserve it verbatim.

## Language

The agent instructions are English. **The notes are written in whatever language
you write in** — a brief you can hand to a colleague is worth more than one in a
language your market does not speak. Verbatim customer quotes stay in their
original language whatever the rest of the note uses: a translated complaint
loses the texture that made it worth quoting. Field names and confidence values
stay English so the audit scripts keep working.

## Optional skills

Nine agents take their method from the reference files of other skills, if they
happen to be installed: `ads-competitor`, `ads-math`, `ads-plan`, `seo-cluster`,
`seo-plan`, `seo-content-brief`, `geo-optimizer`, `apple-design`,
`product-management:write-spec`, and `synthetic-consumer-research`. They read
those files; they do not invoke the skills. If one is missing the agent works
from its own knowledge, marks the note `confidence: low`, and says which source
was absent. **An incomplete install never stops the agency.**

## Make it yours

The 34 agent files are **generated**. Editing `agents/*.md` by hand works until
someone regenerates, and then it is gone. The roster lives in one place:

```bash
python3 tools/make-agents.py agents
```

`tools/make-agents.py` holds every agent as a dict — id, model, department,
round, output path, mission, section list — plus the shared body that all of
them inherit. Change the shared body once and all 34 change together, which is
the only reason they have not drifted apart. To add an agent: add a dict, run
the generator, and add a matching row to `office/js/roster.js` so it gets a desk.

To change which model an agent runs on, change `model` there. The split today
is five on `opus` — the ones doing synthesis and judgement — twenty-six on
`sonnet`, three on `haiku` for the mechanical collectors.

## When something does not work

**The office does not open.** Run `scripts/open-office.sh` by hand; it prints
the reason on stderr. The usual ones: the office repo is not cloned (it prints
the `git clone` line), or `office_auto` is `"never"` in `~/.agency/config.json`.

**The office shows agents you did not run.** The stream file was not reset. The
orchestrator writes `session_started` at the top of each round, which truncates
it; if you are driving `write-event.js` by hand, write that event first.

**The synthetic panel was skipped.** It needs an embeddings provider, and
`panel.embeddings` in config is `null` until you set one. The note still gets
written, says the panel did not run, and is marked `confidence: low`.

**Notes came out in the wrong language.** Agents write in the language you
write in. Give the idea in the language you want the notes in.

**A note is full of `confidence: low`.** That is the system working. Check the
"Unverified" section of `00-BRIEF.md` for which source would not load, and
either re-run that agent with `/agency refresh <agent>` or go look yourself.

## Licence

MIT. The vendored copy of three.js in the office repository is also MIT.
