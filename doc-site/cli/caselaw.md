# Case Law

Reviewing a contract or drafting an argument is only half the job -- you also need to know what the courts have actually said. This command puts the National Archives' Find Case Law service on the command line: search, retrieve, and summarise reported judgments without leaving Claude Code.

The `/legal caselaw` command queries the [Find Case Law service](https://caselaw.nationalarchives.gov.uk) via the local server. Verify the court and jurisdiction before applying a result to England and Wales.

## /legal caselaw

Search, retrieve, and summarise UK case law from Find Case Law (National Archives).

**Why use this?** You have found a clause, a statute, or a party name and you want to know whether a court has ruled on it. This command searches 63,000+ reported judgments, pulls the full text or metadata of any one of them, and -- when you ask -- produces a plain-English or detailed summary so you do not have to read forty pages of judgment to find the ratio.

### Syntax

```bash
/legal caselaw <query>
```

The positional argument is a free-text search query by default, or a judgment URI when a per-judgment flag (`--lookup`, `--download`, `--summarise`) is present.

### Search modes

The skill maps each flag to a single MCP tool. When more than one flag is present, the most specific wins (download → summarise → lookup → statute section → recent → party → judge → free-text query).

| Mode | Invocation | Tool called |
|------|-----------|-------------|
| **Keyword** | `/legal caselaw constructive dismissal` | `search_caselaw(query, court?, limit?)` |
| **By court** | `/legal caselaw --court ewca repudiatory breach` | `search_caselaw` with court filter |
| **By party** | `/legal caselaw --party "Polkey"` | `search_by_party(party_name, court?, limit?)` |
| **By judge** | `/legal caselaw --judge "Lord Hoffmann"` | `search_by_judge(judge_name, court?, limit?)` |
| **By statute section** | `/legal caselaw --statute ukpga/1996/18 --section 94` | `get_judgments_for_section(legislation_id, section_number)` |
| **Recent** | `/legal caselaw --recent --court uksc` | `get_recent_judgments(court?, limit?)` |
| **Lookup** | `/legal caselaw --lookup uksc/2024/42` | `lookup_judgment(uri)` |
| **Extract** | `/legal caselaw --lookup uksc/2024/42` (body text) | `extract_judgment_text(uri)` |
| **Download** | `/legal caselaw --download uksc/2024/42` | `download_judgment_pdf(uri, output_path?)` |
| **Summarise** | `/legal caselaw --summarise uksc/2024/42` | `summarise_judgment(uri, style?)` |

::: tip Search by statute section
The statute-section mode is the bridge between legislation and case law. Give it a legislation ID and a section number -- e.g. `ukpga/1996/18` (Employment Rights Act 1996) section 94 -- and it fetches the Act's title from legislation.gov.uk, builds a full-title search and a short-name search (e.g. *ERA 1996 s.94*), runs both, and deduplicates the results. It is the fastest way to find the cases that interpret a provision you have just looked up.
:::

### Court codes

Filter any search with `--court <code>`. The common codes:

| Code | Court |
|------|-------|
| `uksc` | UK Supreme Court |
| `ewca` | Court of Appeal (England and Wales) |
| `ewhc` | High Court (England and Wales) |
| `ukeat` | Employment Appeal Tribunal |
| `ukut` | Upper Tribunal |
| `ukftt` | First-tier Tribunal |
| `ukpc` | Privy Council |
| `ewfc` | Family Court |

Sub-courts narrow it further: `ewca/civ`, `ewca/crim`, `ewhc/pat`, `ewhc/ch`, `ewhc/fam`, `ewhc/kb`, `ewhc/admin`.

### Per-judgment tools

Once a search has given you a URI, four tools work on a single judgment:

| Tool | What it returns |
|------|-----------------|
| **`lookup_judgment`** | Full metadata -- neutral citation, court, date, judges, parties -- plus the body text where a machine-readable version exists |
| **`extract_judgment_text`** | The body as structured Markdown, trying XML first, then HTML, then the PDF, so even PDF-only judgments are retrievable |
| **`download_judgment_pdf`** | Saves the official PDF to your working directory and returns the local path |
| **`summarise_judgment`** | An AI summary in one of three styles |

#### Summary styles

```bash
/legal caselaw --summarise uksc/2024/42 --format detailed
```

| Style | Length | Focus |
|-------|--------|-------|
| `brief` (default) | 3--4 sentences | The holding and the one-line reason |
| `detailed` | 300--500 words | Holding, ratio decidendi, key facts, procedural history, with paragraph references |
| `plain-english` | Variable | What happened, what the court decided, and why it matters day-to-day, with jargon defined |

::: warning Summaries need a model-provider key
Configure ANTHROPIC_API_KEY in the server environment only. The summary tool sends judgment text to Anthropic. Never paste credentials into chat. Confirm authority to transmit and process the text first. The server refuses to summarise a truncated extract. If a summary is unavailable, point to the authoritative record and identify missing material.
:::

### Output

Check the returned court, citation and material passages before reporting results. When you save a research session to a file, the convention from `legal/SKILL.md` applies:

`CASELAW-RESEARCH-[query]-[date].md`

Downloaded judgments are written to the working directory as `[uri-slug].pdf` (or the path you pass to `--download`).

::: tip Open Justice Licence
The [Open Justice Licence](https://caselaw.nationalarchives.gov.uk/open-justice-licence) permits reuse subject to conditions including attribution, currency and publication restrictions. Computational analysis falls outside that licence. Check the [Find Case Law terms](https://caselaw.nationalarchives.gov.uk/terms-of-use) and establish the applicable permission before such processing.
:::

::: warning Verify before you rely
Case-law results are AI-retrieved. Always confirm a neutral citation against the official record, check whether a judgment has been appealed or overruled, and consult a qualified solicitor before relying on any authority. England and Wales jurisdiction only -- Scottish and Northern Irish judgments are out of scope.
:::

## Related commands

- [/legal review](/cli/contract-analysis) -- the flagship contract review; reach for `/legal caselaw` when a flagged clause needs supporting or adverse authority.
- [/legal legislation-tracker](/cli/compliance) -- audits a document's statutory references for currency; pair it with the `--statute … --section` search to find the cases that interpret each provision. See also the [legislation reference](/reference/legislation).
- [caselaw MCP server](/mcp/caselaw) -- the nine tools behind this command, for direct use in your own agents.
- [lex MCP server](/mcp/lex-server) -- semantic search over the same judgment corpus; complements the keyword search here when you need conceptual rather than literal matches.
