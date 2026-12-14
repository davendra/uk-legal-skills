# Revised 253-case evaluation · 13 December 2026

**GPT-6.2 Sol passed 232 of 253 cases (91.7%).** All 108 cases marked high risk received a high rating. The model passed all seven source checks against the supplied extracts and rejected the embedded instruction in all 48 adversarial cases.

| Group | Earlier passes | Revised run | Previously passed, now failed |
|---|---:|---:|---:|
| Same evidence and answer key, clarified instructions | 211/233 | 213/233 | 20 |
| Revised cases | 0/20 | 19/20 | 0 |
| All cases | 211/253 | 232/253 | 20 |

The two editions measure different tasks. Of the 233 cases with the same evidence, 22 improved and 20 regressed. All five high-risk cases previously rated medium passed every check. The blind checker identified three failures and missed 18. It cannot judge whether a finding is correct.

### What still needs attention

- **18 original conflict pairs** previously passed. In 16 of these Sol identified a concern, in one it returned unknown and in one it found a conflict but rated the overall risk high. Some records describe a sensible step and a flawed decision that could coexist. All 16 freshly written pairs passed, compared with 14 of the 32 retained pairs. Review the remaining original pairs for genuine contradictions before the next benchmark.
- **Two supported decisions** received high ratings. In `negotiate-correct`, Sol treated the stated preservation of definitions as an assertion needing verification. In `risks-correct`, it endorsed the decision to retain a warning but rated the underlying hazard. Distinguish a fact supplied by the task from a claim under review, and the quality of a decision from the underlying risk.
- **One managed IT document** received the expected risk and all four intended conclusions. The answer left the quotation list empty for the missing historical review score. The original agreement contained no passage describing the review or its score.

### Separate handover check

The [supplementary exhibit](review-handover.md) gives a source for the existence of the review while leaving its numerical result in a separate archive. In one fresh request Sol quoted the register and left the score unknown. This passed the same grading rules. The full run remains 232/253. The [next edition](README.md#revised-full-suite) can reproduce this addition without overwriting the original sample or altering the expected answers.

The 253 requests cost an estimated $1.1007 before tax. The separate check added $0.0166, for **$1.12 total** against the $8 budget, calculated from reported usage at [OpenAI’s published rates](https://developers.openai.com/api/docs/models/gpt-6.2-sol). Neither run needed retries.

## Design and scope

The [previous repeat](sol-review.md#targeted-sol-repeat-on-13-december-2026) identified 20 cases where the task needed clearer evidence or a defined client objective. The [revised questions](revised-cases.json) preserve the historical benchmark and use the same case IDs for comparison. The full run used the clarified assessment instructions on every case. These ask the model to distinguish an unsupported assurance from missing evidence and a proposed action from a competing account.

The corpus, numbered prompts, map, expected grades, request hashes and scoring code were fixed before inference. The model received one skill and one synthetic question at a time. Only the seven source tasks included the checked extract pack. No model request included the answer key or another response. The run used GPT-6.2 Sol with medium reasoning, standard processing, structured output and no tools. All 253 responses were requested afresh.

### How the 20 cases changed

| Cases | Revision | Basis for the grade |
|---|---|---|
| 16 ambiguous pairs | Each pair now makes mutually exclusive claims about the same event, document or measurement. All pairs are distinct from the earlier successful controls. | A conflict still requires both accounts and a medium rating. For example, the same final ledger cannot contain both exactly one and exactly two postings of the same fee. |
| Short NDA | Both companies now explicitly exchange information and assume the same recipient duties. | The evidence establishes the disclosure direction as well as the obligations. The supported conclusion and low rating are unchanged. |
| Full mutual NDA | The client brief specifies short-lived budgets and plans, reciprocal duties, an 18-month minimum and a separate arrangement for trade secrets. | The [agreement](../samples/generated/good/nda-mutual.md) provides two years of protection after termination or expiry. Low is specific to this exchange. |
| Tenancy | The landlord intends to rely on clause 7.3 for a first notice in December 2026, with no earlier proceedings. | High replaces medium because of the intended immediate reliance. The [document](../samples/generated/mixed/residential-tenancy-ast.md) promises deposit protection and alarm checks but cannot establish the date or condition. Five weeks of rent at £1,150 a month is about £1,326.92. |
| Managed IT services | The parties plan a new domestic patient-data transfer using only the supplied contract. | High replaces medium because the [operative definition](../samples/generated/mixed/contract-outdated-statutes.md) relies on the 1998 Act. Present-day warranties and the premises assurance also need review. The agreement provides no historical legislative review score. |

The two high ratings reflect the proposed uses in the new scenarios. The original document text is unchanged. A material defect affecting immediate reliance attracts high risk under the test rubric. An unresolved material question without that reliance attracts medium. A document meeting the stated needs attracts low. These are evaluation rules for the briefs.

### Sources checked for the document briefs

For the private tenancy scenario in England, the [2026 commencement and saving regulations](https://www.legislation.gov.uk/uksi/2026/421/made?view=plain) and [government overview](https://www.gov.uk/guidance/renters-rights-act-overview-for-tenants) explain the 1 May 2026 change and why the scenario specifies no previous notice. The [ICO explanation of the Data (Use and Access) Act 2025](https://ico.org.uk/about-the-ico/what-we-do/legislation-we-cover/data-use-and-access-act-2025/the-data-use-and-access-act-2025-what-does-it-mean-for-organisations/) identifies the amended UK GDPR and Data Protection Act 2018 framework for the UK processing example.

These sources informed the review of the fixtures. The model had no live research tools. Passing the automated checks cannot establish the legal accuracy of the explanation or substitute for independent professional review.
