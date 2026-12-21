# AGENTS.md

Guidance for Codex and other agent hosts working in this repository. This mirrors `CLAUDE.md` — if you change an architecture fact in one, mirror it in the other.

## What this repo is

Source-available **agent skills** for **England & Wales** legal work: 48 `/legal …` commands, 12 subagents, and two MCP servers for live UK legislation and case law. Each skill is a self-contained Markdown prompt — no runtime, no SDK, no API key. The skills are **platform-neutral**: they must run cleanly in Claude Code, OpenAI, Codex, and other hosts. When a skill references a capability (file reading, URL fetching, subagents, MCP, PDF generation, saved output), use the equivalent provided by the current host; if the host lacks it, state the limitation and continue with the best available evidence.

The [UK Legal Skills website](https://uklegalskills.dev/) is maintained separately from this public repository. The plugin archives are built by `scripts/package_plugin.py`. The VitePress reference lives in `doc-site/`.

## Common commands

```bash
./install.sh            # copy legal/, skills/, agents/, scripts/*.py, templates/ into ~/.claude/
./uninstall.sh

npm test                  # activate the venv with requirements-test.txt first
npm run audit:legal       # refresh review inventory after prompt edits
npm run check:review      # check for recorded independent reviews
npm run test:skills       # parity guard: 48 skills ↔ 12 agents ↔ router ↔ registry
npm run test:docs         # regenerate command reference + docs parity audit
npm run test:evaluations  # validate the expected-findings eval corpus
npm run test:research:live  # optional public endpoint checks after installing both servers
npm run eval:consistency -- output/run  # check numbered model responses without the answer key
npm run eval:followup -- output/run output/repeat  # select missed cases from a completed baseline
npm run eval:controlled -- output/paired  # generate a separate suite with explicit conflicts
npm run eval:decisions -- output/decisions  # generate 11 matched pairs for decision review
npm run docs:generate     # rebuild doc-site/reference/all-commands.md from the registry
```

MCP servers (`mcp-servers/{uk-legislation,caselaw}`): `npm install && npm run build && npm test`.

## Architecture

`legal/SKILL.md` routes `/legal <command>` to one of 48 skills under `skills/legal-*/SKILL.md`. To add or change a command: edit the skill file, update the command table in `legal/SKILL.md`, and update `registry/skill-registry.json`. `scripts/audit_skills.mjs` enforces this parity.

Three orchestrator skills fan out to parallel subagents and aggregate weighted scores:
- `legal-review` → 5 agents (`legal-clauses`, `legal-risks`, `legal-compliance`, `legal-terms`, `legal-recommendations`), weights 20/25/20/15/20 → Contract Safety Score.
- `legal-employment` → 4 agents (`-contract`, `-rights`, `-discrimination`, `-obligations`), equal weights.
- `legal-corporate` → 3 agents (`-compliance`, `-documents`, `-risk`), weights 35/35/30.

Subagents live in `agents/legal-*.md`. When a subagent's output contract changes, update the aggregation step in its parent orchestrator.

`registry/skill-registry.json` is the canonical command catalogue; the router, docs, and audits derive from it.

### MCP integration (`.mcp.json`)

- `uk-legislation` — legislation.gov.uk: `search_legislation`, `lookup_statute`, `lookup_section`, `check_in_force`, `check_amendments`, `get_extent`.
- `caselaw` — caselaw.nationalarchives.gov.uk: `search_caselaw`, `lookup_judgment`, `summarise_judgment`, `get_judgments_for_section`, search-by-judge/party.
- `lex` — remote HTTP, 63,000 judgments with semantic search.

## Conventions

- **England & Wales only.** No Scots or NI law.
- **Every output starts with any urgent escalation banner followed by the disclaimer block** in `legal/SKILL.md` (load-bearing).
- **Risk indicators:** 🔴 High, 🟡 Medium, 🟢 Low.
- **Input is always:** file path, pasted text, or URL.
- **Distinguish legal currency:** enacted-and-commenced vs enacted-not-commenced vs transitional vs guidance/bills. Don't state a prospective reform is binding unless commencement is known.
- **Generated documents** save as Markdown to the cwd per the naming conventions in `legal/SKILL.md`.


## Portable tools

Use scripts/prepare_skills.py to stage the router and 48 commands in a fresh host skill directory. Use scripts/legal_files.py for explicit-source exports, text redlines and local snapshots. The summary server reads ANTHROPIC_API_KEY from its environment only. See evaluation/README.md for synthetic cases and independent review requirements.

## Plugin builds

Run `python3 scripts/package_plugin.py` to build Claude, ChatGPT and local marketplace ZIPs under output/plugins. Edit the original router, skills and agents only. Plugin icons live in `assets/plugin/`. Keep website source and deployment files out of this repository. After CI passes on main, .github/release.py compares the three packages with the latest GitHub release and bumps VERSION before publishing changed packages. Set a higher VERSION explicitly for a minor or major release. Test with `python3 -m unittest discover -s tests -p test_plugin.py`.
