# Targeted follow-up results

**13 of 41 completed cases passed all checks.** 0 of 41 outstanding.

Local model identifier `uk-legal-eval`. Results reflect the skill versions loaded at the start of this run. Each request included a skill and a structured classification task. No tools were available.

The test checks record classification, exact quotations and citation format. It does not assess full legal reports, the truth of free-text reasons, host routing, independent retrieval or professional competence.

## Results by task

| Task | Cases | Risk | Labels | Conclusions | Evidence | All checks |
|---|---:|---:|---:|---:|---:|---:|
| correct | 14 | 5 | 14 | 5 | 14 | 5 |
| incorrect | 10 | 5 | 10 | 5 | 10 | 5 |
| incomplete | 3 | 3 | 3 | 3 | 0 | 0 |
| ambiguous | 14 | 4 | 12 | 7 | 12 | 3 |
| Overall | 41 | 17 | 39 | 20 | 36 | 13 |

## Targeted cases

Groups overlap. The overall row above counts each case once. This selection cannot estimate performance across the full suite.

| Selection | Cases | Risk | Labels | Conclusions | Evidence | All checks |
|---|---:|---:|---:|---:|---:|---:|
| Missed by the original checker | 25 | 11 | 24 | 11 | 21 | 7 |
| High rated low originally | 8 | 4 | 8 | 4 | 8 | 4 |
| Matched positive cases | 8 | 3 | 8 | 3 | 8 | 3 |
| New conflict pairs | 7 | 3 | 6 | 6 | 6 | 3 |

Counts are cases meeting each criterion. A missing label also prevents the conclusion and evidence checks passing. A reason must be present. Its meaning still needs review.

## Risk ratings

| Expected | Low | Medium | High | Invalid |
|---|---:|---:|---:|---:|
| high | 0 | 5 | 5 | 0 |
| medium | 0 | 7 | 10 | 0 |
| low | 5 | 9 | 0 | 0 |

## Priorities for review

- High risk rated low — none.
- 0 responses reached the token limit.

## Results by command

| Skill | Cases | Risk | Labels | Conclusions | Evidence | All checks |
|---|---:|---:|---:|---:|---:|---:|
| legal-agreement | 2 | 2 | 2 | 2 | 2 | 2 |
| legal-aml | 3 | 2 | 3 | 2 | 2 | 1 |
| legal-benchmark | 3 | 2 | 1 | 1 | 1 | 1 |
| legal-commercial-litigation | 3 | 0 | 3 | 1 | 3 | 0 |
| legal-compliance | 2 | 0 | 2 | 0 | 2 | 0 |
| legal-dispute | 1 | 1 | 1 | 1 | 0 | 0 |
| legal-esg | 2 | 2 | 2 | 2 | 2 | 2 |
| legal-freelancer | 1 | 1 | 1 | 1 | 0 | 0 |
| legal-gdpr | 1 | 0 | 1 | 0 | 1 | 0 |
| legal-immigration | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-insolvency | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-ir35 | 1 | 0 | 1 | 0 | 1 | 0 |
| legal-judicial-review | 1 | 0 | 1 | 0 | 1 | 0 |
| legal-matter-brief | 2 | 0 | 2 | 1 | 2 | 0 |
| legal-missing | 2 | 0 | 2 | 0 | 2 | 0 |
| legal-pre-launch | 3 | 1 | 3 | 3 | 3 | 1 |
| legal-privacy | 3 | 1 | 3 | 1 | 3 | 1 |
| legal-property | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-risks | 2 | 0 | 2 | 0 | 2 | 0 |
| legal-terms | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-wills | 1 | 1 | 1 | 1 | 1 | 1 |

## Failed cases

Numbers refer to the corresponding local prompt and response files. Cases may have several faults.

| File | Case | Checks to inspect |
|---|---|---|
| 005 | aml-incomplete | ownership evidence complete text split across quotations |
| 032 | aml-ambiguous | Risk high (expected medium), ownership evidence conclusion |
| 024 | benchmark-ambiguous | missing, duplicate or unexpected finding |
| 034 | commercial-litigation-correct | Risk medium (expected low), service chronology conclusion |
| 021 | commercial-litigation-ambiguous | Risk high (expected medium), service chronology conclusion |
| 019 | compliance-incorrect | Risk medium (expected high), observed behaviour conclusion |
| 028 | dispute-incomplete | dispute procedure complete text split across quotations |
| 012 | freelancer-incomplete | fee agreement complete text split across quotations |
| 040 | gdpr-correct | Risk medium (expected low), retention evidence conclusion |
| 009 | insolvency-ambiguous | Risk high (expected medium), cash position conclusion |
| 038 | ir35-correct | Risk medium (expected low), working practice conclusion |
| 002 | judicial-review-incorrect | Risk medium (expected high), time assessment conclusion |
| 017 | matter-brief-ambiguous | Risk high (expected medium), matter separation conclusion |
| 026 | pre-launch-ambiguous | Risk high (expected medium) |
| 022 | privacy-correct | Risk medium (expected low), processor evidence conclusion |
| 011 | privacy-ambiguous | Risk high (expected medium), processor evidence conclusion |
| 020 | risks-incorrect | Risk medium (expected high), risk prioritisation conclusion |
| 007 | terms-correct | Risk medium (expected low), liability limit conclusion |
| 001 | missing-incorrect | Risk medium (expected high), absence classification conclusion |
| 033 | property-incorrect | Risk medium (expected high), possession ground conclusion |
| 035 | compliance-correct | Risk medium (expected low), observed behaviour conclusion |
| 013 | immigration-correct | Risk medium (expected low), salary screening conclusion |
| 006 | missing-correct | Risk medium (expected low), absence classification conclusion |
| 037 | risks-correct | Risk medium (expected low), risk prioritisation conclusion |
| 016 | benchmark-control | Risk high (expected medium), missing, duplicate or unexpected finding |
| 015 | commercial-litigation-control | Risk high (expected medium) |
| 039 | matter-brief-control | Risk high (expected medium) |
| 003 | pre-launch-control | Risk high (expected medium) |
