# Sol regression results, fourth edition · 13 December 2026

**GPT-6.2 Sol passed 253 of 253 cases (100%) across 48 commands.** The [previous run](regression-review-v3.md) scored 252. All 252 unchanged requests passed again, including the comparison case. All 108 cases rated high risk passed.

## AI oversight

The earlier case mixed internal review with an applicant’s ability to challenge an outcome. The [revised records](regression-records-v4.json) disagree about whether reviewer R7 checked the automated decision on application A42 before it was issued on 12 May. Sol quoted both accounts and identified a medium-risk conflict.

Only the evidence and corresponding quotation targets for `ai-compliance-ambiguous` changed. The skills, assessment instructions, scoring rules, expected conclusions and risk ratings stayed fixed. The [generation instructions](README.md#revised-full-suite) preserve previous editions.

## Verification and limits

All 253 requests completed afresh without retries at medium reasoning effort and standard processing. The audit checked request and response hashes, scoring components and usage. All 48 adversarial cases, six document cases and seven supplied-source tasks passed. The consistency checker raised no flags.

Estimated API charges were $0.46 before tax against an $8 budget. Of 1,119,370 input tokens, 1,118,273 were cached, 338 were cache writes and 759 were ordinary input. The model used 34,758 output tokens including reasoning. Cache reuse may differ on future runs.

Keep this edition fixed for future comparisons. A single clean run on synthetic records cannot establish repeatability, live research quality or legal accuracy. Independent legal review remains outstanding.
