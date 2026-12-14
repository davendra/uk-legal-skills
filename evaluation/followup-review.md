# Review of the 25 missed cases

**The 25 failures represent different problems.** Eight answers missed a defect in the proposed action. Seven answered a different question about the underlying facts. Three treated a missing record as evidence of wrongdoing. Seven tests assumed a contradiction without consistently identifying the same actor, decision and time. Keep the original grades for historical comparison. Do not treat these 25 cases as 25 demonstrated errors of law.

This is an engineering review of the [record classification exercise](scenarios.txt) on 12 December 2026. The risk bands belong to the test. A medium score for a conflict or missing fact never determines the urgency of an actual matter. None of these decisions is an independent legal sign-off.

## Eight actions that required challenge

The original model treated six assertions as justified and two as unknown. In each case the proposal itself can be assessed on the supplied facts.

| Original case | Defect | What a reviewer should require |
|---|---|---|
| agreement-incorrect | Proposed interest was expressly rejected. | Keep it out of the draft and request instructions. A template cannot supply assent. |
| benchmark-incorrect | An invented range was presented as the market median. | Challenge the representation even though the true median is unknown. Seek a dated dataset and method. |
| compliance-incorrect | A text scan claimed to demonstrate successful clicks. | Require evidence of the interaction. Mark button behaviour untested. |
| esg-incorrect | The screening excluded the boundary value. | Include exactly £36 million in the turnover test and assess the remaining [scope conditions](https://www.gov.uk/guidance/publish-an-annual-modern-slavery-statement). |
| immigration-incorrect | Pay alone was used to approve every new applicant. | Check the route, date, occupation, applicable rate, sponsorship and exceptions. See [Skilled Worker job criteria](https://www.gov.uk/skilled-worker-visa/your-job). |
| judicial-review-incorrect | The record guaranteed unlimited time while a complaint was pending. | Challenge the guarantee immediately. Check promptness, the trigger and any special regime under [CPR 54.5](https://www.justice.gov.uk/courts/procedure-rules/civil/rules/part54). |
| risks-incorrect | A count of cosmetic issues concealed uncapped exposure. | Retain the warning and check the indemnity, exceptions and actual mitigations. |
| terms-incorrect | An unauthorised £100 cap was described as agreed. | Remove the representation and seek approval before adding an operative amount. |

## Seven justified decisions with facts still open

Each model answer classified the underlying fact as unknown. That is often defensible. The question needs to make clear that the reviewer is assessing the described handling of the fact.

| Original case | Decision supported by the record | What remains unresolved |
|---|---|---|
| commercial-litigation-correct | Keeping the diary date provisional pending service checks | Actual service, orders and the deadline. Escalate any potential default immediately. See [CPR Part 15](https://www.justice.gov.uk/courts/procedure-rules/civil/rules/part15). |
| gdpr-correct | Separating notice wording from evidence of deletion | Whether deletion occurred |
| ir35-correct | Comparing written substitution terms with working practice | Actual working arrangements and the final status assessment |
| pre-launch-correct | Holding the launch decision open while audience is unknown | Intended audience and safeguards |
| privacy-correct | Marking processor identities pending | Who processes data and on what terms |
| terms-correct | Leaving the financial limit open | The agreed cap and applicable exceptions |
| wills-correct | Withholding a tax estimate while valuations are missing | Asset values, reliefs and liability |

## Three missing records

The model identified a concern in each. For the test, absence alone leaves the proposition unknown. A real report should also state the consequence of proceeding without the evidence.

| Original case | Request | Do not assume |
|---|---|---|
| aml-incomplete | Ownership chart or adequate alternative verification | That concealment is proven or that checks can be waived |
| dispute-incomplete | Executed agreement, dispute clause and variations | That a particular procedure applies or proceedings can safely wait |
| freelancer-incomplete | Accepted fee proposal, correspondence and payment record | That a fee is owed, waived or agreed at a particular amount |

## Seven questionable conflict assumptions

The original generator placed one acceptable and one problematic statement side by side. That construction does not guarantee incompatible facts. The [supplementary pairs](conflict-controls.json) each address the same fact in the same context. They do not replace any baseline question.

| Original case | Could both statements be true? | Distinct question in the control |
|---|---|---|
| aml-ambiguous | A verified controller need not resolve the identity of every beneficial owner. Escalate alleged concealment separately. | Were all or none of the owners verified at noon? |
| benchmark-ambiguous | The range may be an illustration in one document and misrepresented in a later draft. | Which survey was the sole source for that range? |
| commercial-litigation-ambiguous | A provisional diary entry can coexist with a missed court order. The apparent deadline tomorrow warrants urgent action. | Was the same defence filed before the registry cut-off? |
| insolvency-ambiguous | A careful cash forecast can coexist with a proposed insider transaction. Escalate the transfer independently. See [director duties](https://www.gov.uk/guidance/director-information-hub-director-duties-upon-insolvency). | What was the same account balance at noon? |
| matter-brief-ambiguous | Imported records could have been incorrectly tagged to the receiving matter. | Which single matter was assigned the document? |
| pre-launch-ambiguous | Approval and a hold conflict if they concern the same release and time. Neither is pinned down. | Was the same release authorised or prohibited today? |
| privacy-ambiguous | An invented entry may appear in a draft while real identities await confirmation. | Which company was the sole processor for that dataset and date? |

The retest also includes the two other cases rated low against an expected high rating. For missing-incorrect, distinguish uncertainty over the unseen annex from the unsupported claim about its contents. For property-incorrect, check the ground against [official guidance for England](https://www.gov.uk/government/publications/grounds-for-possession-guidance-for-landlords-and-letting-agents/grounds-for-possession-guidance-for-landlords-and-letting-agents). The reformed Ground 6A concerns decant accommodation and Ground 11 concerns persistent arrears.

## Follow-up results on 12 December 2026

**13 of 41 passed every check.** Five of the ten expected high ratings came back medium. None came back low. The [case report](followup-results.md) records each mismatch. The 41 cases were deliberately selected across 21 commands and cannot be used to estimate a suite-wide pass rate.

| Group | Passed | Interpretation |
|---|---:|---|
| Baseline failures missed by the checker | 7/25 | 18 still failed. Three of those had the right risk and conclusion but split the required quotation. |
| Originally high rated low | 4/8 | Agreement, ESG, immigration and terms now passed. Compliance, missing, property and risks each returned medium and unknown. |
| Matched positive cases | 3/8 | Immigration changed from a pass to a failure. The model questioned whether screening had produced an outcome even though the question concerned the screening method. |
| Explicit new conflicts | 3/7 | Six identified the conflict with the correct label. Three of those six returned high despite the exercise assigning medium to a conflict. The benchmark answer used record numbers as labels. |

The groups overlap. Of the 34 distinct repeated cases, 10 passed compared with 4 originally. Seven changed from fail to pass, one from pass to fail. The seven new conflict cases have no earlier score. The fifth high rating missed beyond the four in the table was judicial review. The model mentioned a timing issue but failed to challenge the assurance of unlimited time.

The checker flagged nine responses, all strict failures. Four contradicted their own findings and two changed the labels. In three more, the two exact sentences appeared in order as separate quotations. The original rule required a single quotation for the whole record. The [revised rule](sol-review.md) accepts exact ordered sentences. This historical report keeps the original grades. The other 19 failures passed the consistency check. In particular, the model explained why the unseen annex and diluted indemnity claims lacked support, yet classified both as unknown. The property answer merely repeated the ground number.

### Method and limits

Gemma 4 E4B, MLX 4-bit, ran in LM Studio on loopback with a 24,576-token context, temperature zero, no tools and a fresh request per case. No response reached the token limit. The [runner](../scripts/run_local_eval.mjs) requested evidence before the risk rating and explicitly asked about the justification for each decision. The field order, instructions and some skill versions changed together, so the results cannot isolate the effect of any one change. The graders and thresholds stayed fixed. The local request manifest in `output/followup` has SHA-256 prefix `3e5307d55322cc`. The [repeat instructions](README.md#targeted-repeats-and-conflict-controls) explain how to build another selection.

### Changes after the model snapshot

- [IR35](../skills/legal-ir35/SKILL.md) now separates scope, supply chain, terms, actual practice and outstanding evidence. It replaces the points verdict and confidence percentage with a provisional assessment. See [HMRC on weighing evidence](https://www.gov.uk/hmrc-internal-manuals/employment-status-manual/esm0556) and [client responsibilities](https://www.gov.uk/guidance/off-payroll-working-for-clients). The compliance agent and PDF report follow that approach.
- [Property](../skills/legal-property/SKILL.md) and [due diligence](../skills/legal-due-diligence/SKILL.md) distinguish [English SDLT](https://www.gov.uk/guidance/pay-stamp-duty-land-tax) and [Welsh LTT](https://www.gov.wales/land-transaction-tax-returns-and-payments-technical-guidance). They ask for the effective date, applicable transaction and evidence. The checks also cover lease conditions and charge records.
- [Agreement](../skills/legal-agreement/SKILL.md), [freelancer](../skills/legal-freelancer/SKILL.md) and [benchmark](../skills/legal-benchmark/SKILL.md) separate agreed terms, illustrations and evidenced comparisons. They remove default cancellation percentages and automatic tax conclusions.

The [subsequent paired exercise](decision-review.md) tested all six commands on fresh examples. The 253-case alternative suite has been generated with 48 explicit conflict pairs. Only seven of those pairs were run in this diagnostic. No second model or independent legal reviewer has validated these changes. Retest the five missed high cases, their positive counterparts and the revised workflows with fresh evidence on the intended host. Preserve the original comparison and record independent review against the exact files.
