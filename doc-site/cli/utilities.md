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

Downloads 30 sample legal documents across 3 quality tiers for testing UK Legal Skills commands.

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

### Quality Tiers

Documents span three quality tiers for comprehensive testing:

| Tier | Count | Purpose | Characteristics |
|------|-------|---------|-----------------|
| **Good** | ~10 | Well-drafted documents | Strong protections, full compliance, market-standard clauses, proper execution |
| **Mixed** | ~10 | Average quality documents | Some gaps, partial compliance, common weaknesses, typical real-world drafting |
| **Bad** | ~10 | Deliberately flawed documents | Missing clauses, compliance failures, unfair terms, expired provisions, non-compliant execution |

::: tip Why Three Tiers?
The tier spread ensures you can test the full range of analysis output. Good-tier documents should score 80+, mixed-tier documents should score 50--79, and bad-tier documents should score below 50. This validates that the analysis correctly identifies strengths and weaknesses.
:::

### Sources

Documents are sourced from publicly available UK legal resources:

| Source | What It Provides |
|--------|-----------------|
| **GOV.UK** | Model contracts, template agreements, regulatory guidance, statutory forms |
| **ACAS** | Employment contract templates, settlement agreement guides, HR policy templates |
| **ICO** | DPIA templates, privacy notice templates, data protection guidance |
| **Law Society** | Practice notes, model clauses, standard form documents |
| **Companies House** | Filed articles of association, confirmation statements, annual accounts |

### Directory Structure

Documents are saved to a `samples/` directory in the current working directory, organised by category:

```
samples/
  contracts/
    good/
    mixed/
    bad/
  employment/
    good/
    mixed/
    bad/
  property/
    good/
    mixed/
    bad/
  ...
```

### Examples

```bash
# Download all 30 sample documents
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

After downloading, you can test any UK Legal Skills command against the samples:

```bash
# Test contract review against a good document
/legal review ./samples/contracts/good/service-agreement.md

# Test employment review against a bad document
/legal employment ./samples/employment/bad/zero-hours-contract.md

# Generate a PDF from the analysis
/legal report-pdf
```

---

## Related commands

- [/legal review](/cli/contract-analysis) — the review whose output you export
- [Example output](/reference/sample-report) — a sample review report
- [All commands](/reference/all-commands) — the full catalogue
