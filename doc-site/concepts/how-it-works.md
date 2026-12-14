# How UK Legal Skills Works

A skill gives your AI a set of checks to run and a format for reporting the results. For example, `/legal review` divides a contract review into five parts.

## How a contract review works

1. Supply a contract as a file, pasted text or URL supported by your host.
2. The skill identifies the document type and flags missing information.
3. Five specialist roles examine clauses, risks, compliance, terms and recommendations.
4. The skill combines the findings into a report with a weighted Contract Safety Score.
5. Check the findings against the original wording and take unresolved issues to a solicitor.

## Skills Are Markdown Prompts

Every `/legal` command maps to a **SKILL.md** file inside `skills/legal-*/`. Each file is a self-contained prompt that tells the model:

- What jurisdiction to apply (England & Wales)
- What legislation to reference
- How to structure the analysis (phases, checklists, scoring)
- What output format to produce

There is no shared library, no runtime code, and no compiled artefacts. A skill is pure text.

## The Orchestrator

When you run `/legal review`, the main orchestrator at `legal/SKILL.md` reads your command and routes it to the correct skill file. The routing table maps every command to its skill directory:

```
/legal review     →  skills/legal-review/SKILL.md
/legal employment →  skills/legal-employment/SKILL.md
/legal ir35       →  skills/legal-ir35/SKILL.md
...
```

## Single-Agent vs Multi-Agent Skills

Most skills run the analysis in one pass using your host’s model.

Three skills use specialist roles that can run in parallel when the host supports subagents.

### `/legal review` -- 5 Parallel Agents

| Agent | File | Weight |
|-------|------|--------|
| Clause Analysis | `agents/legal-clauses.md` | 20% |
| Risk Assessment | `agents/legal-risks.md` | 25% |
| Compliance Check | `agents/legal-compliance.md` | 20% |
| Terms Analysis | `agents/legal-terms.md` | 15% |
| Recommendations | `agents/legal-recommendations.md` | 20% |

The parent skill aggregates the five agent outputs into a single **Contract Safety Score** (0--100).

### `/legal employment` -- 4 Parallel Agents

| Agent | File | Weight |
|-------|------|--------|
| Contract Review | `agents/legal-employment-contract.md` | 25% |
| Employment Rights | `agents/legal-employment-rights.md` | 25% |
| Discrimination Scan | `agents/legal-employment-discrimination.md` | 25% |
| Obligations Map | `agents/legal-employment-obligations.md` | 25% |

All four agents carry equal weight.

### `/legal corporate` -- 3 Parallel Agents

| Agent | File | Weight |
|-------|------|--------|
| Compliance | `agents/legal-corporate-compliance.md` | 35% |
| Documents | `agents/legal-corporate-documents.md` | 35% |
| Risk | `agents/legal-corporate-risk.md` | 30% |

## How Agents Work

Each agent is a separate markdown file in `agents/` that defines a focused analysis task. When the parent orchestrator skill runs, it launches all its agents **simultaneously** using the Agent tool. Each agent:

1. Receives the ingested document text
2. Performs its specialised analysis
3. Returns a structured result (scores, findings, recommendations)

The parent skill then collects all agent responses and **aggregates** them using the defined weights into a final scored report.

::: tip
Parallel agents are significantly faster than running analyses sequentially. A 5-agent contract review completes in roughly the same wall-clock time as a single-agent skill.
:::

## Beyond the Command Line

The [UK Legal Skills website](https://uklegalskills.dev/) is maintained separately from this public repository. The plugin archives are built by `scripts/package_plugin.py`. The VitePress reference lives in `doc-site/`.
