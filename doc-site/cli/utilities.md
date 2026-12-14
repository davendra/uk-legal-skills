# Utilities

Two utility commands: professional PDF report generation and sample document downloading for testing.

## /legal report-pdf

Choose an explicit Markdown report from one matter. This command supports Word and A4 PDF. For a Word redline, use /legal compare with two versions. Keep the originals for comparison. Install the optional export dependencies from the project root.

```bash
python3 -m pip install -r requirements-reports.txt
python3 scripts/legal_files.py export alpha.md alpha.pdf
python3 scripts/legal_files.py export alpha.md alpha.docx
python3 scripts/legal_files.py redline old.md new.md changes.docx
```

The renderer handles headings, simple pipe tables and plain text. Inspect layout and glyphs before relying on an export. Redlines compare text, excluding original formatting and embedded objects. Existing outputs are protected against replacement.

## /legal fetch-samples

Searches public sources for documents by category. Results vary. The repository also includes 38 fictional examples that you can use offline.

### Syntax

```bash
/legal fetch-samples <type>
```

### Supported Types

| Type | What Is Downloaded |
|------|-------------------|
| `contracts` | Template contracts, model agreements, sample commercial terms |
| `employment` | Employment contract templates, HR policies, settlement agreements |
| `property` | Tenancy agreements, lease templates, conveyancing documents |
| `corporate` | Articles of association, shareholder agreements, board resolutions, Companies House filings |
| `compliance` | Privacy policies, GDPR templates, DPIAs, cookie policies |
| `templates` | General legal templates from law societies and government sources |
| `case-law` | Court judgments, case summaries, tribunal decisions |
| `all` | All of the above categories |

### Sources

Documents are sourced from publicly available UK legal resources:

| Source | What It Provides |
|--------|-----------------|
| **GOV.UK** | Model contracts, template agreements, regulatory guidance, statutory forms |
| **ACAS** | Employment contract templates, settlement agreement guides, HR policy templates |
| **ICO** | DPIA templates, privacy notice templates, data protection guidance |
| **Law Society** | Practice notes, model clauses, standard form documents |
| **Companies House** | Filed articles of association, confirmation statements, annual accounts |

### Where documents go

The skill saves downloads under `samples/fetched/<type>/` and records the sources in `samples/fetched/catalogue.json`. Both are excluded from Git in this repository.

### Examples

```bash
# Search every category
/legal fetch-samples all

# Download only employment templates
/legal fetch-samples employment

# Download only corporate governance documents
/legal fetch-samples corporate
```

::: warning Network Required
This command downloads documents from public sources and requires an active internet connection. Downloads may take a few minutes depending on connection speed.
:::

### Using Samples for Testing

From the repository root, try these commands on the included fictional files.

```text
/legal review samples/generated/good/nda-mutual.md
/legal employment samples/generated/mixed/employment-zero-hours.md
/legal compare samples/generated/mixed/contract-v1.md samples/generated/mixed/contract-v2.md
```

---

## Related commands

- [/legal review](/cli/contract-analysis) — the review whose output you export
- [Example output](/reference/sample-report) — a sample review report
- [All commands](/reference/all-commands) — the full catalogue
