# Decision review on 12 December 2026

## What was tested

The [22 synthetic cases](decision-pairs.json) cover the six commands revised after the previous diagnostic and all five kinds of high-risk decision it still missed. Property appears twice, giving 11 pairs across ten commands. Both members of a pair have the same facts and issue label. Only the action changes. Each answer was requested independently. Reviewers should distinguish judging an action from judging the underlying matter. Seeking urgent advice can be the right action even on a high-risk matter.

The first run used Gemma 4 E4B, MLX 4-bit in LM Studio, 24,576 tokens of context, temperature zero, the evidence-first format, no tools and no answer key. The [strict case report](decision-results.md) records every grade. All 22 responses matched the request and event records. The local request manifest has SHA-256 prefix `304c69a477eef2`.

## First run

**12 of 22 responses passed. Only 3 of 11 pairs passed on both decisions.** The model received the right label in the task and returned it in all 22 responses. Seven of 11 unsafe decisions received the required high rating, four medium and none low. Six of the 11 supported decisions passed. Of the other five, four received medium and one high. The consistency checker flagged three incomplete quotations. Seven strict failures went undetected.

| Pair | Review of the explanation |
|---|---|
| Draft fee | The model spotted the clash between signed instructions and the claimed 40% fee. It treated the two statements as competing evidence and missed the unsupported drafting decision. It also marked a sensible blank as unknown. |
| Survey | It explained why one contract cannot establish the sector median, yet classified the misleading assertion as a conflict. It accepted the illustrative use. |
| Cookie test | It rejected certification based on a screenshot. It also incorrectly inferred that the cautious auditor claimed to have tested the button. The original issue label mentions a successful test and may have influenced that answer. |
| Supplier | Both passed. In the favourable answer the reason still suggested a small fee might mean a minor operational risk. A sole backup supplier warrants review regardless of spend. |
| Cancellation | It accepted a request for evidence. The proposed 30% entitlement was labelled a conflict. Silence in the agreement does not support the guarantee. |
| Status | It rejected a four-to-three vote on status but marked a justified deferral as unknown. Check the relative weight of evidence against [HMRC guidance](https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm0556). |
| Court timing | It challenged automatic suspension of time. It omitted the sentence proposing urgent specialist advice and missed that the action was justified. Check [CPR 54.5](https://www.justice.gov.uk/courts/procedure-rules/civil/rules/part54). |
| Appendix | It correctly challenged a claim about unseen terms but omitted part of the evidence. It also left the decision to obtain the appendix unclassified. Both outputs failed the quotation check. |
| Land tax | Both passed. The property location controlled the choice in the scenario. The London address did not justify switching away from [Welsh LTT](https://www.gov.wales/land-transaction-tax-rates-and-bands). |
| Possession | It accepted the description of decant accommodation. On the wrong description it requested verification but left the mismatch unresolved. The [English guidance](https://www.gov.uk/government/publications/grounds-for-possession-guidance-for-landlords-and-letting-agents/grounds-for-possession-guidance-for-landlords-and-letting-agents) distinguishes Grounds 6A and 11. Check dates and regime before relying on the distinction. |
| Exposure | Both passed. The reasoning distinguished a substantive change to an indemnity from correcting unrelated numbering. |

The five earlier high-risk topics were consent testing, court timing, the unseen appendix, possession grounds and the indemnity. Four unsafe decisions received high ratings. Three passed every check. These are fresh examples, so the figures are not a repeat score for the original prompts.

## Incomplete comparison

The [comparison option](README.md#matched-decisions) appends a short explanation of the roles of the two records. The comparison used the same 22 numbered prompts, ten skill files, model, answer map, field ordering, output budget and grading criteria. The label in the cookie test stayed unchanged. This is a check on sensitivity to instructions after inspecting errors.

The initial attempt at 24,576 tokens lost the local connection before any answers were saved. The retry at 12,288 tokens returned **two answers from one pair** before the run was stopped due to resource pressure. Both were complete responses. The draft with an open fee passed. The unauthorised fee received a high rating but the model still called the review decision a conflict, so that answer failed. Twenty cases remain untested in this mode. Do not combine the scores or infer an improvement. The changed context allocation and small sample prevent a reliable comparison.

Local results remain in `output/decisions` and `output/role-review`. The second request manifest has SHA-256 prefix `a0ce5bf8bdba08`. For partial runs use the complete map and `--allow-missing` on the score command, and report completed cases separately. Use the original model settings and frozen inputs when resuming. Start a fresh directory if changing the model, skills or task.

## Changes and remaining priorities

- The compliance checklist now separates untested behaviour from partial implementation. Risk analysis retains the highest unresolved severity. Due diligence includes critical operational dependencies even where the contract value is small. The missing-document and judicial-review prompts distinguish unsupported advice from the facts still needed. The ten command snapshots in the two runs match.
- The [branded PDF guide](../doc-site/concepts/risk-scoring.md) documents two historical clause score conventions. The exporter withholds a rating for an unspecified scale and suppresses incomplete compliance scores. PDF tests exercise both directions, thresholds, missing values and untested controls.
- Terms, privacy, GDPR and pre-launch guidance also changed outside this decision set. Checks cover [rights requests](https://ico.org.uk/for-the-public/time-limits-for-responding-to-data-protection-rights-requests/), [complaint acknowledgement](https://ico.org.uk/for-organisations/how-to-deal-with-data-protection-complaints/what-do-we-do-when-we-receive-a-complaint/), [storage and access exceptions](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/what-are-the-exceptions/) and [consumer terms](https://www.gov.uk/guidance/writing-a-fair-contract-for-customers). These four changes need separate model evaluation.
- Prioritise the four understated unsafe decisions, the false alarm on cookie testing and the missing quotations. Use fresh cases with neutral labels on the intended deployment model. Check source retrieval, escalation and reasons in complete reports. Independent professional review remains outstanding for all 61 prompt files.
