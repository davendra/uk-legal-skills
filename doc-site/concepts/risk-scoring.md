# Risk scoring

A high contract safety score indicates stronger protection. A high severity score indicates greater exposure. Read the scale for the command and keep any critical finding prominent. Where decisive evidence or an agent result is missing, show the gap and withhold the overall score.

## Contract review grades

The `/legal review` command uses these bands for a complete assessment.

| Grade | Safety score | Interpretation |
|---|---:|---|
| A+ | 90–100 | Low risk on the reviewed evidence |
| A | 80–89 | Minor issues |
| B | 70–79 | Some clauses need attention |
| C | 60–69 | Negotiate material points |
| D | 40–59 | Significant changes needed |
| F | 0–39 | Major risks requiring specialist review |

A grade does not authorise signature or replace qualified review.

## Clause scores in branded PDF reports

The optional JSON exporter accepts a top-level `riskScoreDirection` field for the 0–100 `riskScore` on individual clauses. Earlier documentation and the exporter used opposite conventions. Check which convention the source actually uses. Do not infer it from the value.

| Range | `higher-is-riskier` | `higher-is-safer` |
|---|---|---|
| 0 to 30 | Low | High |
| Above 30 to 60 | Medium | Medium |
| Above 60 to 80 | High | Acceptable |
| Above 80 to 100 | Critical | Strong |

The exporter lists the greatest exposure first within the assessed clauses. Without a recognised direction it shows any valid raw value as unassessed and withholds the overall gauge. Do not enter 1–10 severity values in this field. Provide any urgent warnings as a list of redacted descriptions in `escalationTriggers`. The Markdown export workflow preserves the approved source text separately.

## Contract Safety Score (Flagship Review)

The `/legal review` command produces a **Contract Safety Score** -- a weighted average from five parallel agents:

| Agent | Weight |
|-------|--------|
| Clause Analysis | 20% |
| Risk Assessment | 25% |
| Compliance Check | 20% |
| Terms Analysis | 15% |
| Recommendations | 20% |

```
Contract Safety Score = (clauses × 0.20) + (risks × 0.25) + (compliance × 0.20)
                      + (terms × 0.15) + (recommendations × 0.20)
```

## IR35 evidence

`/legal ir35` gives a provisional view with the evidence for and against it. A points total cannot establish tax status. Each factor records the terms, evidence of working practice and outstanding questions. The report identifies separate decisions for each engagement and period. Risk colours indicate which issues need attention. See the [assessment workflow](/cli/employment).

## Compliance Framework Scoring

For `/legal compliance`, distinguish a verified pass, a partial implementation, a failure, an untested check and a requirement that does not apply. An untested control receives no assumed credit. Show the missing evidence and withhold affected percentages and the overall grade. For completed assessments, divide the weighted total by the sum of applicable weights.

For example, a screenshot of a refusal button cannot establish its effect on advertising cookies. The branded PDF can record the limitation using this input.

```json
{
  "type": "compliance",
  "frameworks": [
    {"name": "PECR", "weight": 15, "status": "untested"}
  ],
  "checkItems": [
    {"framework": "PECR", "check": "Behaviour on refusal", "status": "untested",
     "notes": "Screenshot only. Obtain evidence of behaviour after refusal."}
  ]
}
```

Use percentage points for weights. Keep the framework name identical in both lists. The exporter suppresses the affected score and gauge if it receives an untested item.

## Recommendation Priority Levels

All skills produce recommendations with a priority level:

| Priority | Meaning | Action |
|----------|---------|--------|
| **Critical** | Fundamental legal risk, potential invalidity | Must address before signing |
| **High** | Significant exposure, material disadvantage | Should address before signing |
| **Medium** | Improvement opportunity, minor risk | Address during negotiation |
| **Low** | Best practice, drafting quality | Address if convenient |

Each recommendation includes:

- **Clause reference** -- which clause is affected
- **Issue** -- what the problem is
- **Current text** -- the problematic wording
- **Replacement text** -- suggested alternative language

## Employment Review Scoring

The `/legal employment` command produces additional structured scores:

- **ERA 2025 compliance dashboard** -- pass/fail/warning for each employment right
- **Equality Act matrix** -- status per protected characteristic
- **Financial exposure** -- estimated liability in GBP for non-compliance
- **Obligations mapping** -- employer and employee duties with triggers and deadlines

## Risk Analysis Scoring (`/legal risks`)

For `/legal risks`, 1–3 is low severity, 4–6 medium and 7–10 high. The overall score is the highest unresolved severity when coverage is complete. Likelihood informs prioritisation separately. Explain actual mitigation before reducing a warning. Quantify financial exposure only with a supported basis and identify overlapping losses.
