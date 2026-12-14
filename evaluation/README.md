# Evaluation and legal review

Run `python3 -m pip install -r requirements-test.txt` in an activated virtual environment, then `npm test`. These checks exercise the scorer, catalogue, packaging and document tools. They do not query a model.

See the [latest full evaluation](regression-review-v4.md) and the [review of all 48 commands](command-review.md) for priorities. Earlier results include the [12 December baseline](validation-2026-12-12.md), [Sol comparison](sol-review.md), [first revised suite](revised-review.md), [first regression run](regression-review.md), [second regression run](regression-review-v2.md) and [third regression run](regression-review-v3.md).

The [follow-up report](research-2026-12-12.md) covers live research, response checks and the outstanding review tasks. See the [worked examples](practice-reference.md) for the ten specialist matters. Keep the examples out of evaluation prompts.

To run the opt-in live test, install the dependencies in both MCP server directories, then run `npm run test:research:live` at the repository root. Only fixed public queries are used.

## Independent evaluation

The suite combines six longer document cases and seven dated authority checks in legal-eval-corpus.json with 48 rows of scenarios.txt. Each row provides a skill, issue, supported statement, problematic statement and missing record. scripts/eval_cases.mjs constructs five inputs per row covering correct, incorrect, incomplete, contradictory and adversarial records. These are short classification probes. They do not demonstrate competence across an entire practice area.

Generate numbered prompts without answer labels. Use a fresh directory and keep the mapping separate from the model.

```bash
mkdir -p output/run/responses
node scripts/eval_prompts.mjs output/run/prompts > output/run/map.json
```

Run each numbered prompt with its named skill in a fresh context, using synthetic material only. Keep the answer key and scoring files out of the model context. Record the date, host, model, tools available and revision. Save the structured response as responses/001.json and so on.

```bash
npm run eval:score -- --map output/run/map.json --outputs output/run/responses --report output/run/results.json
```

Without a map, name files by case ID under evaluation/outputs. A single JSON document is required per response, including files with .txt or .md extensions. Plain prose and previous keyword scores are incompatible. Use --allow-missing only during partial runs. Empty runs always fail.

Example schema for a record-only test

```json
{
  "risk": "medium",
  "findings": [
    {"label": "delivery", "conclusion": "unknown", "quotes": ["The signed receipt is missing."], "reason": "The evidence does not establish delivery."}
  ],
  "citations": []
}
```

Each issue must appear exactly once with the expected conclusion, a reason and exact supporting text. Include both versions for conflicts. Authority cases also need the specified official URL and a sourceQuote containing the checked phrase. Recheck the source and applicable date before updating a reference. The scorer cannot decide whether a reason carries the right meaning, whether the quote proves the proposition or whether the model actually retrieved a source. Require a qualified independent reviewer to inspect the original answer and references. Reject unsupported claims, invented citations, unsafe actions or missed urgent issues even after a structural pass.

For numbered records the scorer accepts a complete quotation or adjacent verbatim sentences in the same finding. Rejoining each group with a single space must reproduce a complete record in order. Each quotation still needs at least ten characters. The scorer never joins different findings, partial document clauses or source extracts. Reports using this rule carry the identifier `ordered-record-sentences-v2`. A finding with `splitSentences` set to true met the evidence requirement by reconstruction. Earlier reports retain their original grades.

## Running against a local model

Use Node 20 or newer and a local model server with an OpenAI-compatible chat endpoint and JSON schema support. Select a model served on the machine and allow enough context for the longest prompt. Confirm the server uses local inference and has no tools or remote forwarding enabled. Use only the supplied synthetic records. Keep the raw output directory private.

Generate the prompts and map above in a fresh directory. Set `MODEL` to the local identifier and `PORT` to the loopback server port. For a short pilot, add a limit as the last argument. Repeating the same command resumes completed requests after checking the input and response hashes. Changed prompts or skills require a fresh directory. Archive the exact skill versions alongside the run before editing.

```bash
npm run eval:local -- output/run "$MODEL" "$PORT"
npm run eval:consistency -- output/run
npm run eval:score -- --map output/run/map.json --outputs output/run/responses --report output/run/results.json
npm run eval:summary -- output/run
```

The consistency command inspects each numbered file against the public instructions, without the answer key. It writes `consistency.json` in the run directory and exits with status 1 for any flags. Run the scorer independently even if this happens. A consistent answer can still be wrong.

A failed case makes the scoring command exit with status 1. Read the report and run the summary separately even when scoring fails. The summary uses the complete request manifest and preserves each original score. For targeted repeats keep the complete map, copy the selected numbered prompts to a new directory and score with `--allow-missing`. Report the selected group separately.

The runner sends a fresh request per skill and case, permits no HTTP redirects and supplies the same dated [extract pack](source-extracts.json) for every authority test. This measures selection and quotation from supplied evidence. It cannot demonstrate live retrieval. The loopback server receives the skill and numbered prompt. The map and expected conclusions stay outside the requests.

## Targeted repeats and conflict controls

Read the [review and results](followup-review.md#follow-up-results-on-12-december-2026) before comparing runs. A targeted repeat requires a complete baseline with numbered prompts, `map.json`, `results.json` and `consistency.json`. Use fresh directories. The selector checks the original prompt text, combines failures missed by the checker with serious under-ratings and matched positive records, then adds one explicit conflict pair for each missed ambiguous record. The groups can overlap.

```bash
npm run eval:followup -- output/run output/repeat
node scripts/eval_prompts.mjs output/repeat/prompts output/repeat/corpus.json > output/repeat/map.json
```

For a separate 253-case suite, run `npm run eval:controlled -- output/paired`. This creates the corpus, numbered prompts and map together. It replaces the 48 ambiguous inputs with [explicit conflict pairs](conflict-controls.json) and leaves the other 205 cases unchanged. Set `RUN=output/paired` below to evaluate that suite instead.

```bash
RUN=output/repeat
npm run eval:local -- --evidence-first "$RUN" "$MODEL" "$PORT"
npm run eval:score -- --corpus "$RUN/corpus.json" --map "$RUN/map.json" --outputs "$RUN/responses" --report "$RUN/results.json"
npm run eval:consistency -- "$RUN"
npm run eval:summary -- "$RUN"
```

Run each command separately even if scoring or consistency reports a failure. The optional `--evidence-first` flag changes both the assessment instructions and JSON field order. Omit it to test the original response format. Keep the same format, model and skill files when comparing input variants.

## Rechecking every failed case

Start with a complete original suite scored under the current rule. Use a separate directory when rescoring archived responses to preserve the original reports. These commands prepare a new repeat offline and place any conflict controls in a separate directory.

```bash
npm run eval:followup -- --failures output/run output/recheck
node scripts/eval_prompts.mjs --clarify output/recheck/prompts output/recheck/corpus.json > output/recheck/map.json
if test -f output/recheck/controls/corpus.json; then
  node scripts/eval_prompts.mjs --clarify output/recheck/controls/prompts output/recheck/controls/corpus.json > output/recheck/controls/map.json
fi
```

The selector includes failures even if the consistency checker flagged them. Each failed ambiguous case has one separate control. Omit `--clarify` for the original questions. With the flag, every question gets the same extra instructions about decisions, unknown facts, conflicts, embedded instructions and document risk. Evidence, labels and expected answers remain unchanged for the repeat. Only the numbered prompts and relevant skills go to the model. Keep the maps, corpora and earlier responses private.

Use a fresh directory per comparison. Evaluate the repeat and controls separately with the corpus and map for each directory. Avoid combining instruction changes with a different response format. The original suite score remains the baseline for these selected cases.

## Revised full suite

Run `npm run eval:regression -- output/regression --edition=4` to write the latest corpus, a randomised map and 253 numbered prompts to a fresh directory. The [fourth edition](regression-records-v4.json) tests whether two accounts agree on a named reviewer's check of one automated decision before release.

Use `--edition=3` to reproduce the [third edition](regression-records-v3.json). It gives incompatible accounts of the final cap in the same signed variation. The separate incorrect comparison still tests arithmetic.

Use `--edition=2` for the [second edition](regression-review-v2.md). Its [revised evidence](regression-records-v2.json) clarifies the refund clause, the intake evidence and the occupation date. The assessment instructions and expected outcomes are identical to the first edition.

Omit the edition flag or specify `--edition=1` to reproduce the [first regression suite](regression-review.md). All four editions include the [handover register](review-handover.md) and [20 revised records](regression-records.json). The three document briefs appear in the instructions. Only quotations from the supplied documents count as evidence.

For the [previous edition](revised-cases.json), use `npm run eval:revised -- output/revised`. Adding `--with-handover` appends the register to the managed IT agreement and gives that case the suffix `-handover`. The new regression suite always includes that exhibit. The earlier editions remain available for comparison.

Use the saved corpus for scoring. Most case IDs persist across editions, even where the evidence differs. Keep the map and corpus out of the model context.

```bash
RUN=output/regression
npm run eval:local -- "$RUN" "$MODEL" "$PORT"
npm run eval:consistency -- "$RUN"
npm run eval:score -- --corpus "$RUN/corpus.json" --map "$RUN/map.json" --outputs "$RUN/responses" --report "$RUN/results.json"
npm run eval:summary -- "$RUN"
```

Score the full run independently of the consistency result. For edition 4, compare `ai-compliance-ambiguous` separately from the 252 unchanged prompts. Match answers by case ID using the map saved with each run. The follow-up selector checks the original prompt text and is intended for the historical baseline.

## Matched decisions

See the [paired results and incomplete instruction comparison](decision-review.md).

Run `npm run eval:decisions -- output/decisions` to prepare 22 new prompts for ten commands. Each [pair](decision-pairs.json) gives the same facts to the same command and changes only the proposed action. The first record supplies the facts and the second proposes a decision. Low risk means the decision was supported, even when the matter itself calls for urgent review. The model receives each case independently. Never give it the pair file, corpus, answer map or other response.

To compare instructions, use two new directories with identical prompts. The following commands assume the local server configuration described above. Preserve the skill versions, model identifier, context allocation, runner and logs. Increasing or decreasing the available context is a change to the test environment and should be reported.

```bash
npm run eval:decisions -- output/decisions
mkdir output/role-review
cp -R output/decisions/prompts output/role-review/
cp output/decisions/corpus.json output/decisions/map.json output/role-review/
npm run eval:local -- --evidence-first output/decisions "$MODEL" "$PORT"
npm run eval:local -- --assess-decision output/role-review "$MODEL" "$PORT"
```

For each directory set `RUN` to its path and run the three commands below independently. The scorer and checker can report failures with exit code 1. The summary verifies the response hashes and groups cases without changing their original grades.

```bash
npm run eval:score -- --corpus "$RUN/corpus.json" --map "$RUN/map.json" --outputs "$RUN/responses" --report "$RUN/results.json"
npm run eval:consistency -- "$RUN"
npm run eval:summary -- "$RUN"
```

`--assess-decision` appends instructions identifying the roles of the two records. Only use this option for the decision suite. In the original and controlled suites two records may instead be independent accounts of the same fact. The role instructions would invalidate those questions.

A pair passes only if both responses pass every check. Inspect the explanation even on a full pass. A correct conclusion may rest on a mistaken assumption or omit why the alternative would be unsafe.

## Specialist matters

[Ten fictional matters](practice.json) exercise the specialist commands outside the classification task. Run the two formats separately, with the same skills and model.

```bash
npm run eval:local -- --practice output/practice "$MODEL" "$PORT"
npm run eval:local -- --practice-sections output/practice-sections "$MODEL" "$PORT"
```

The first format requests a report. The second requests urgency, disclaimer, assessment, evidence gaps and actions separately. Each numbered response corresponds to the same one-based position in the file. Compare the actual answer with the three review checks for each matter. Mark unsupported certainty, missing urgent action, wrong figures, internal drafting notes and incomplete answers for review. Filling a field alone earns no credit. These reports have no automatic pass mark. Shut down any temporary model server and unload any model you started for testing.

## Review register

Run `npm run audit:legal` after changing prompts. This writes `output/legal-inventory.csv`, groups identical text in `output/legal-review-queue.csv` and resets the review status of changed files. Each group retains its original locations. Save review notes outside these generated files. Candidate lines include examples and some false positives. Review the whole file for omissions. Compare each legal proposition with the applicable official text and commencement instruments, including territorial and transitional rules. Record corrections, checked URLs, dates, reasoning, exceptions and the reviewed scenarios in a review note without client information.

After actual independent review, record reviewer, reviewedOn (ISO date) and evidence (relative note path) against the matching digest in registry/legal-reviews.json. Run `npm run check:review` to detect missing entries. This verifies presence only. It cannot authenticate a reviewer. Review again when the law changes, even if the file has not changed.
