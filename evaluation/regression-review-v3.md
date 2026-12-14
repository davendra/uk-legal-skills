# Sol regression results, third edition · 13 December 2026

**GPT-6.2 Sol passed 252 of 253 cases (99.6%).** The [previous run](regression-review-v2.md) had the same score. One revised case passed and one of the 252 identical requests changed from pass to fail. All 108 cases rated high risk in the key passed.

## Comparison case

In the previous test both accounts gave identical figures, so the arithmetic resolved the direction of change. The [revised evidence](regression-records-v3.json) gives opposing accounts of the same signed variation. One puts the new cap at £120,000 and the other at £60,000, both starting from £80,000. Sol quoted both, identified a medium-risk conflict and recommended checking the signed text. The separate incorrect arithmetic case also passed.

Only the evidence and corresponding quotation targets for `compare-ambiguous` changed. The skills, assessment instructions, scoring rules, expected conclusions and risk ratings remained fixed. The [generation instructions](README.md#revised-full-suite) preserve all three editions.

## New disagreement

In `ai-compliance-ambiguous`, one record describes a named reviewer checking decisions and recording overrides. The other says eligibility is decided automatically and nobody can challenge it. The previous answer read “nobody” as including the reviewer and matched the medium-risk conflict in the key. This time Sol interpreted the restriction as applying to the people affected. It judged the absence of a challenge process a high-risk concern. Both quotations were exact.

Keep the failed grade. For independent review, separate the reviewer's power to override an outcome from the applicant's ability to challenge it. A direct test of inconsistent oversight could ask whether the named reviewer did or did not check the same individual decision before release. Retain this example to track variation across runs.

## Verification

All 253 requests across 48 commands completed without retries using standard processing and medium reasoning effort. The audit checked request hashes, saved responses, grades and usage. All labels and evidence checks passed. The consistency checker flagged no answers, as the disputed classification was internally consistent.

Estimated cost was **$0.47 before tax** against an $8 budget. The run used 1,119,337 input tokens including 1,118,238 cached tokens and 340 cache writes, plus 35,200 output tokens including reasoning. The estimate uses the same rates as the previous run.

These synthetic checks assess structured responses. Independent legal review remains outstanding.
