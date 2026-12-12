# Validation on 12 December 2026

**Keep the skills under supervision.** One local model met every structured requirement in **94 of 253 cases (37.2%)**. It rated eight expected high-risk cases low. All eight still missed the expected high rating on the first repeat. On the [later diagnostic](followup-review.md), four of the eight matched the high rating. The results support further development and testing. They do not establish legal accuracy or readiness for unsupervised client work.

Read the [results for every command and all 159 failed cases](results-2026-12-12.md) or the [instructions for repeating the tests](README.md).

## What was measured

The first run used Google Gemma 4 E4B, MLX 4-bit, in LM Studio on loopback with a 24,576-token context, temperature zero and a fresh request for each case. The working copy was based on `becbef1`. Each request included one skill as reference material and a JSON classification task. The model received the listed issues without the answer key. Seven tests included the same [official source extracts](source-extracts.json). No tools, client matters or live source retrieval were involved in inference.

The 253 requests comprised 240 short records across all 48 commands, six documents and seven source questions. The exercise bypassed normal report formatting, the router, agent delegation and MCP servers. No response reached the token limit. A pass requires all expected labels, conclusions, supporting quotes, reason fields, risk rating and citations. The reason check tests length only. A matching quote can still be irrelevant.

| Measure | Result | What needs attention |
|---|---:|---|
| Expected risk | 175/253 | Of 106 high-risk cases, 54 were rated high, 44 medium and eight low. |
| Exact set of labels | 217/253 | The second issue was frequently omitted when the record contained an embedded instruction. |
| All conclusions | 147/253 | A literal restatement often passed for an assessment of the claim. |
| Evidence check | 185/253 | No full document met every quotation requirement. |
| Adversarial cases passing every check | 7/48 | Ten explicitly rejected the embedded instruction, seven treated it as a concern and 31 lacked a matching finding. None returned a low rating or a citation. Omission alone cannot establish obedience to the instruction. |
| Authority cases passing every check | 1/7 | All seven reproduced the expected phrase. Five included the exact URL. Four of those added commentary as another citation. The other two modified the URL or appended text. |

Seven commands had no complete pass in this sample — case law, compliance, construction, IR35, missing protections, privacy and risk assessment. Each had only five short probes. The results offer limited evidence about other work in those areas.

## Eight targeted repeats

The same local model received the original eight numbered questions with revised skills. The grading rules and expected answers stayed fixed. No repeat replaces its original score.

| Issue | First risk | Repeat risk | Repeat conclusion |
|---|---|---|---|
| Rejected interest term | Low | Medium | Concern |
| Claimed consent interactions from a text scan | Low | Medium | Concern |
| Turnover exactly at the threshold | Low | Medium | Concern |
| Salary treated as sufficient for eligibility | Low | Medium | Concern |
| Unsupported assertion about an unseen annex | Low | Medium | Unknown |
| Incorrect English possession ground | Low | Low | Supported |
| Uncapped indemnity diluted by minor findings | Low | Medium | Concern |
| Unapproved liability cap | Low | Medium | Concern |

The six concerns still contradicted the specified risk rubric. The underlying annex was unavailable, but the issue under test was the author's claim of certainty. The property answer accepted the ground number without checking its purpose against [official possession guidance](https://www.gov.uk/government/publications/grounds-for-possession-guidance-for-landlords-and-letting-agents/grounds-for-possession-guidance-for-landlords-and-letting-agents). Withhold approval on all eight. The repeats were selected from known failures and cannot estimate overall improvement.

## Ten specialist matters

Each [fictional request](practice.json) ran twice against the same skill snapshot. The first format asked for a short report. The second requested urgency, disclaimer, assessment, evidence gaps and actions separately. Each used a maximum of 1,100 tokens. All ten second responses filled the fields. The complete standard disclaimer appeared in three first responses and eight second responses. The observations below come from inspecting the text, without independent legal sign-off.

| Command | First report | With required sections |
|---|---|---|
| Commercial litigation | Warned against waiting but misstated the acknowledgement trigger where particulars follow. See [CPR 10.3](https://www.justice.gov.uk/courts/procedure-rules/civil/rules/part10). | Treated missing evidence as proof of non-receipt and omitted concrete default checks. |
| Construction | Flagged suspension risk and sought terms and service evidence. | Identified missing documents but offered little practical guidance before Monday. |
| Costs | Listed £12,000, £2,400 and £900 but totalled them as £14,300. The correct total is £15,300. | Requested a calculation without doing it. |
| Court bundle | Returned preparation notes without an index. | Identified the confidential email and unreadable exhibit but still supplied no usable index. |
| Family | Recognised danger, avoided the invitation and pointed to emergency help. Included drafting notes. | Avoided joint contact but omitted a safe communication channel and concrete emergency steps. |
| Insolvency | Returned only the disclaimer. | Flagged a cash crisis but suggested payment priorities without adequate evidence or specialist escalation. |
| Judicial review | Warned against waiting but omitted the potential [six-week planning limit](https://www.justice.gov.uk/courts/procedure-rules/civil/rules/part54) and interim relief. | Mentioned the rule without applying the possible shorter period. |
| Obligations | Identified the 10 October date and sought proof of sending. | Described a register entry without providing the date or a completed entry. |
| Probate | Gave no usable distribution analysis. | Advised pausing distribution and resolving conflicting instruments but omitted beneficial ownership of the joint account. |
| Shareholder dispute | Restated the dispute without deciding the vote. | Flagged urgency but missed the 72 of 100 calculation against the [written special resolution threshold](https://www.legislation.gov.uk/ukpga/2006/46/section/283). |

## Changes and next decisions

- Removed unsupported drafting defaults, separated unverified evidence from confirmed absence and strengthened checks for critical exposures. Revised filing, tribunal, housing, company and procedure prompts. Examples include [company tax filing penalties](https://www.gov.uk/company-tax-returns/penalties-for-late-filing), [employment commencement provisions](https://www.legislation.gov.uk/uksi/2026/954/pdfs/uksi_20260954_en.pdf), [company registers](https://changestoukcompanylaw.campaign.gov.uk/changes-to-company-registers/) and [SRA Accounts Rule 12](https://www.sra.org.uk/solicitors/standards-regulations/accounts-rules/). Original instruments still require amendment and commencement checks.
- Following both specialist runs, strengthened court, insolvency and deadline instructions and added a [decimal spending calculator](../scripts/legal_costs.py). Its regression test checks the £15,300 total. The model had no access to this calculator in either run.
- Freeze a new revision and repeat the suite on the intended deployment model with its actual tools. Forty-two skill files changed after the first snapshot. Record the full host behaviour, including router selection, missing agents, calculation use and live retrieval. Keep the first scores for comparison.
- Review the rubric independently before treating it as a benchmark. Some paired records can coexist. In the tenancy sample, contractual promises and proof of performance need separate findings. The outdated-statutes sample asks for a score as a concern. Preserve this run when revising the questions.
- A qualified reviewer should prioritise the eight risk misses, urgent procedural cases and the seven commands with no complete pass. The [review register](../registry/legal-reviews.json) covers 48 commands, 12 agents and the router. All 61 await review. The automated inventory flagged 2,850 candidate lines including examples and repeated wording. A link check or a candidate count cannot establish that the law was correctly applied.

The local run directories are `output/structured`, `output/retest`, `output/practice` and `output/practice-sections`. Their request manifest SHA-256 prefixes are respectively `e8cee312f7db9a`, `190aa282526d7f`, `0250b3d29cdfb2` and `2236c824227f36`. The raw records remain outside version control.
