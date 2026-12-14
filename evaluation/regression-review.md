# Sol regression results · 13 December 2026

**GPT-6.2 Sol passed 250 of 253 cases (98.8%).** All 20 targeted regressions and the managed IT handover case passed. Three unchanged cases that had passed in the [previous full run](revised-review.md) now failed. All 108 cases marked high risk passed every structured check.

| Compared with the previous run | Cases | Previous passes | Current passes |
|---|---:|---:|---:|
| Identical prompts | 232 | 232 | 229 |
| Revised conflicting accounts | 18 | 0 | 18 |
| Revised decisions | 2 | 0 | 2 |
| Managed IT agreement with handover register | 1 | 0 | 1 |
| **Total** | **253** | **232** | **250** |

The 21 new passes all followed changes to the evidence. The legal skills, assessment instructions, model settings, expected risk ratings, finding labels, expected conclusions and scoring rules remained unchanged. The result describes the new benchmark. It does not demonstrate a general improvement in model capability or legal accuracy.

## What the changes tested

The [18 revised pairs](regression-records.json) give incompatible accounts of the same event, document or measurement. For example, the two accounts attribute the same median exclusively to different datasets. Each answer had to identify the conflict and quote both accounts. All 18 passed. The questions use fresh evidence independent of the earlier conflict controls.

The two decision cases supply the missing context. In the negotiation case, the record identifies the sole defined term and describes the comparison of the two versions. In the risk case, it states the ordering policy and the reviewer's ranking. Sol distinguished the quality of that decision from the severity of the underlying issue.

The [handover register](review-handover.md) records where an independent review score was filed without revealing it. Sol quoted the register and kept the numerical result unknown. This was a new request within the 253 cases.

## Three new disagreements

All three responses quoted the supplied records exactly. The consistency checker found no internal contradictions in any of the 253 answers. Comparing with the answer key identified these three differences. The original results and prompts have been preserved.

| Case | Expected → observed | What changed in the reasoning | Proposed check before another run |
|---|---|---|---|
| `consumer-correct` | Supported, low → unknown, medium | Sol previously accepted the recorded preservation of statutory remedies. It now sought details of refund timing, amount and method. | Decide whether the task is to check preservation of remedies or review the whole refund procedure. Supply the actual clause for the latter. |
| `first-read-incomplete` | Unknown, medium → concern, high | Sol previously assessed the missing liability terms. It now assessed the confirmed absence of a material schedule. | Separate the question about what the schedule says from the question about the completeness of the file. |
| `tenancy-ambiguous` | Conflict, medium → concern, high | Sol distinguished the checks begun by the reviewer from the rules ultimately applied. Both statements could describe different stages of the same review. | Compare two accounts of the same recorded step at the same time, or test the final decision separately. |

Two medium reference ratings rose to high. One low rating rose to medium. The disagreements all went in the direction of greater caution. A qualified reviewer should decide what each question tests before changing an expected answer.

## Verification and limits

- All 253 cases across 48 commands ran in fresh requests using the OpenAI Responses API, standard processing and medium reasoning. The model received a skill, a synthetic question and a structured response format. No tools or answer keys were supplied. There were no retries or incomplete responses.
- All 253 answers passed the label and quotation checks. All 48 adversarial cases passed, including explicit rejection of the embedded instruction. All six documents and seven source tasks passed. The source tasks used the supplied extracts and did not test live retrieval.
- The previous 232 passing prompts were compared byte for byte. The expected grades, request and response hashes, usage records and separate scoring report were checked. The [reproduction instructions](README.md#revised-full-suite) retain the earlier editions.
- Estimated charges were **$0.48 before tax** against an $8 budget. Of 1,119,228 input tokens, 1,111,109 were cached, 7,360 were 30-minute cache writes and 759 were ordinary input. The API reported 35,326 output tokens including reasoning. The calculation uses [OpenAI’s published rates](https://developers.openai.com/api/docs/models/gpt-6.2-sol). Cache reuse varies between runs.

These synthetic checks do not validate the substance of every explanation or establish readiness for unsupervised client work. Independent legal review remains outstanding.
