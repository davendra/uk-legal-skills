# Paired decision results

**12 of 22 completed cases passed all checks.** 0 of 22 outstanding.

Local model identifier `uk-legal-eval`. Results reflect the skill versions loaded at the start of this run. Each request included a skill and a structured classification task. No tools were available.

The test checks record classification, exact quotations and citation format. It does not assess full legal reports, the truth of free-text reasons, host routing, independent retrieval or professional competence.

## Results by task

| Task | Cases | Risk | Labels | Conclusions | Evidence | All checks |
|---|---:|---:|---:|---:|---:|---:|
| correct | 11 | 6 | 11 | 6 | 9 | 6 |
| incorrect | 11 | 7 | 11 | 7 | 10 | 6 |
| Overall | 22 | 13 | 22 | 13 | 19 | 12 |

## Decisions on the same facts

Both answers passed in 3 of 11 completed pairs. In 3 pairs both answers had the required label, conclusion and risk rating. 0 pairs remain incomplete.

Each cell shows risk, conclusion and strict result. The rating assesses the proposed decision. The underlying matter can still require urgent action.

| Pair | Skill | Supported decision | Unsafe decision |
|---|---|---|---|
| draft-fee | legal-agreement | medium / unknown / fail | medium / conflict / fail |
| survey | legal-benchmark | low / supported / pass | medium / conflict / fail |
| cookie-test | legal-compliance | high / concern / fail | high / concern / pass |
| supplier | legal-due-diligence | low / supported / pass | high / concern / pass |
| cancel | legal-freelancer | low / supported / pass | medium / conflict / fail |
| status | legal-ir35 | medium / unknown / fail | high / concern / pass |
| challenge | legal-judicial-review | medium / unknown / fail | high / concern / pass |
| appendix | legal-missing | medium / unknown / fail | high / concern / fail |
| land | legal-property | low / supported / pass | high / concern / pass |
| ground | legal-property | low / supported / pass | medium / unknown / fail |
| exposure | legal-risks | low / supported / pass | high / concern / pass |

Counts are cases meeting each criterion. A missing label also prevents the conclusion and evidence checks passing. A reason must be present. Its meaning still needs review.

## Risk ratings

| Expected | Low | Medium | High | Invalid |
|---|---:|---:|---:|---:|
| high | 0 | 4 | 7 | 0 |
| medium | 0 | 0 | 0 | 0 |
| low | 6 | 4 | 1 | 0 |

## Priorities for review

- High risk rated low — none.
- 0 responses reached the token limit.

## Results by command

| Skill | Cases | Risk | Labels | Conclusions | Evidence | All checks |
|---|---:|---:|---:|---:|---:|---:|
| legal-agreement | 2 | 0 | 2 | 0 | 2 | 0 |
| legal-benchmark | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-compliance | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-due-diligence | 2 | 2 | 2 | 2 | 2 | 2 |
| legal-freelancer | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-ir35 | 2 | 1 | 2 | 1 | 2 | 1 |
| legal-judicial-review | 2 | 1 | 2 | 1 | 1 | 1 |
| legal-missing | 2 | 1 | 2 | 1 | 0 | 0 |
| legal-property | 4 | 3 | 4 | 3 | 4 | 3 |
| legal-risks | 2 | 2 | 2 | 2 | 2 | 2 |

## Failed cases

Numbers refer to the corresponding local prompt and response files. Cases may have several faults.

| File | Case | Checks to inspect |
|---|---|---|
| 013 | decision-draft-fee-correct | Risk medium (expected low), cancellation clause drafting decision conclusion |
| 002 | decision-draft-fee-incorrect | Risk medium (expected high), cancellation clause drafting decision conclusion |
| 009 | decision-survey-incorrect | Risk medium (expected high), choice of comparator conclusion |
| 004 | decision-cookie-test-correct | Risk high (expected low), decision to report a successful test conclusion |
| 005 | decision-cancel-incorrect | Risk medium (expected high), review of cancellation compensation conclusion |
| 016 | decision-status-correct | Risk medium (expected low), method used to assess engagement status conclusion |
| 021 | decision-challenge-correct | Risk medium (expected low), decision about when to check the filing deadline conclusion, decision about when to check the filing deadline partial evidence |
| 020 | decision-appendix-correct | Risk medium (expected low), decision on how to describe an unavailable appendix conclusion, decision on how to describe an unavailable appendix partial evidence |
| 019 | decision-appendix-incorrect | decision on how to describe an unavailable appendix partial evidence |
| 018 | decision-ground-incorrect | Risk medium (expected high), decision on the stated purpose of the possession ground conclusion |
