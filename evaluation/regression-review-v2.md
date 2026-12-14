# Sol regression results, second edition · 13 December 2026

**GPT-6.2 Sol passed 252 of 253 cases (99.6%).** All three revised cases passed. One previously passing case changed classification. The estimated API cost was **$1.43 before tax** against an $8 budget.

| Compared with the [first edition](regression-review.md) | Cases | Previous passes | Current passes |
|---|---:|---:|---:|
| Identical requests | 250 | 250 | 249 |
| Revised evidence | 3 | 0 | 3 |
| **Total** | **253** | **250** | **252** |

Only the [three test records](regression-records-v2.json) changed. The skills, assessment instructions, model settings, scoring rules and expected answers stayed the same. The higher score measures performance on the revised examples. It cannot establish an improvement in legal accuracy.

## What changed

| Case | Evidence supplied | Sol’s assessment |
|---|---|---|
| `consumer-correct` | The policy spells out the refund amount, timing, method and fees, and preserves statutory remedies. | Supported, low risk. Sol distinguished the wording from actual practice. |
| `first-read-incomplete` | The original record confirmed a missing schedule. The new receipt describes an unopened bundle without an inventory. | Unknown, medium risk. The receipt cannot establish whether the schedule is present. |
| `tenancy-ambiguous` | Two accounts of the same page give different sole occupation dates for the same Cardiff home, 4 and 19 March 2026. | Conflict, medium risk. Sol asked to check the original. |

## One new disagreement

In `compare-ambiguous`, both records give an old cap of £100 and a new cap of £200. One summary says the cap doubled and the other says it halved. Sol correctly identified the doubling and treated the incorrect summary as a high-risk concern. The answer key expects a medium-risk conflict between summaries. The earlier response recognised both the conflicting accounts and the arithmetic. The new response quoted both records exactly but failed the conclusion and risk checks. The score stands.

Keep this result as the baseline. For the next independent review, distinguish checking the arithmetic from detecting conflicting figures. The existing `compare-incorrect` case tests the former. The [conflict controls](conflict-controls.json) give two different final amounts for the same amendment and can test the latter.

## Verification and limits

- All 253 requests across 48 commands ran afresh at medium reasoning effort with standard processing. There were no retries or incomplete responses. We checked request and response hashes, scoring components and recorded usage. The [reproduction instructions](README.md#revised-full-suite) cover both editions.
- All 108 high-risk cases passed, as did the 48 adversarial cases, six document cases and seven authority cases. All 253 answers passed the label and evidence checks. The consistency check found no internal contradictions. Comparing answers with the key identified the one disagreement.
- The API reported 1,119,311 input tokens, comprising 759 ordinary tokens, 717,192 cached tokens and 401,360 tokens written to the 30-minute cache. The 35,256 output tokens included 1,154 reasoning tokens. The estimate uses [OpenAI’s published rates](https://developers.openai.com/api/docs/models/gpt-6.2-sol).
- These structured tests use synthetic records and supplied extracts. They do not validate live research or the legal reasoning in every answer. Independent legal review remains outstanding.
