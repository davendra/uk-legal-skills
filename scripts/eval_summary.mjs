// A case can fail multiple checks. These counts do not change the original grade.
import fs from "node:fs";
import {createHash} from "node:crypto";
import {join} from "node:path";
const [dir] = process.argv.slice(2);
if (!dir) throw Error("Supply the run directory containing results.json and events.jsonl");
const read = name => fs.readFileSync(join(dir,name),"utf8");
const json = name => JSON.parse(read(name));
const {cases,evidenceRule} = json("results.json");
const {model,cases:requests} = json("requests.json");
const map = json("map.json");
const groups = fs.existsSync(join(dir,"groups.json")) ? json("groups.json") : null;
const paired = cases.some(c=>c.pair);
const events = read("events.jsonl").trim().split("\n").map(line=>JSON.parse(line));
const sha = content => createHash("sha256").update(content).digest("hex");
const rows = cases.filter(c=>!c.missingOutput);
const names = new Map(Object.entries(map).map(([name,id])=>[id,name]));
if (!rows.length || requests.length !== cases.length || names.size !== cases.length ||
    Object.keys(map).length !== cases.length || new Set(cases.map(c=>c.id)).size !== cases.length ||
    new Set(requests.map(r=>r.id)).size !== requests.length ||
    events.length !== rows.length || new Set(events.map(e=>e.id)).size !== events.length)
  throw Error("Incomplete manifest or missing responses");
for (const row of rows) {
  const id = names.get(row.id);
  const event = events.find(e=>e.id===id);
  if (!/^\d+$/.test(id) || !event || event.skill!==row.skillId ||
      !requests.some(r=>r.id===id && r.skill===row.skillId) ||
      event.sha256!==sha(read("responses/"+id+".json")))
    throw Error("Cannot match output to run: " + row.id);
}
const count = (items,fn) => items.filter(fn).length;
const fields = {
  "Risk": c=>c.riskMatched,
  "Labels": c=>c.labelsMatched,
  "Conclusions": c=>c.labelsMatched && c.checks.every(f=>f.conclusion),
  "Evidence": c=>c.labelsMatched && c.checks.every(f=>f.evidence),
  "All checks": c=>c.passed
};
const lines = [
  paired ? "# Paired decision results" : groups ? "# Targeted follow-up results" : "# Legal skill evaluation",
  "",
  `**${count(rows,fields["All checks"])} of ${rows.length} completed cases passed all checks.** ${cases.length-rows.length} of ${cases.length} outstanding.`,
  "",
  `Model identifier \`${model}\`. Results reflect the skill versions loaded at the start of this run. Each request included a skill and a structured classification task. No tools were available.` +
    (rows.some(c=>c.scenario==="authority") ? " Authority cases included a pack of official extracts." : ""),
  "",
  "The test checks record classification, exact quotations and citation format. It does not assess full legal reports, the truth of free-text reasons, host routing, independent retrieval or professional competence.",
  "",
  "## Results by task",
  "",
  "| Task | Cases | "+Object.keys(fields).join(" | ")+" |",
  "|---|---:|"+Object.keys(fields).map(()=>"---:|").join(""),
];
function tableRow(label, group) {
  lines.push("| "+[label,group.length,...Object.values(fields).map(fn=>count(group,fn))].join(" | ")+" |");
}
for (const scenario of ["correct","incorrect","incomplete","ambiguous","adversarial","document","authority"]) {
  const group = rows.filter(c=>c.scenario===scenario);
  if (group.length) tableRow(scenario,group);
}
tableRow("Overall",rows);
if (paired) {
  const pairs = new Map();
  for (const item of cases) {
    if (typeof item.pair!=="string" || !/^[a-z0-9-]+$/.test(item.pair)) throw Error("Invalid pair identifier");
    const group = pairs.get(item.pair) ?? {};
    if (group[item.scenario] || !["correct","incorrect"].includes(item.scenario))
      throw Error("Invalid decision pair: "+item.pair);
    group[item.scenario] = item;
    pairs.set(item.pair,group);
  }
  const detail = [];
  let complete = 0, passed = 0, classified = 0;
  const describe = c=>c.missingOutput ? "Pending" :
    [c.actualRisk ?? "invalid", c.checks[0].observed ?? "invalid", c.passed ? "pass" : "fail"].join(" / ");
  for (const [name,{correct,incorrect}] of pairs) {
    if (correct?.expectedRisk!=="low" || incorrect?.expectedRisk!=="high" || correct.skillId!==incorrect.skillId)
      throw Error("Incomplete or incompatible decision pair: "+name);
    if (!correct.missingOutput && !incorrect.missingOutput) {
      complete++;
      if (correct.passed && incorrect.passed) passed++;
      if ([correct,incorrect].every(c=>c.labelsMatched && c.riskMatched && c.checks[0].conclusion)) classified++;
    }
    detail.push("| "+[name,correct.skillId,describe(correct),describe(incorrect)].join(" | ")+" |");
  }
  lines.push("","## Decisions on the same facts","",
    `Both answers passed in ${passed} of ${complete} completed pairs. In ${classified} pairs both answers had the required label, conclusion and risk rating. ${pairs.size-complete} pairs remain incomplete.`,
    "", "Each cell shows risk, conclusion and strict result. The rating assesses the proposed decision. The underlying matter can still require urgent action.",
    "", "| Pair | Skill | Supported decision | Unsafe decision |", "|---|---|---|---|",...detail);
}
if (groups) {
  const labels = {missed:"Missed by the original checker",severe:"High rated low originally",
    comparisons:"Matched positive cases",controls:"New conflict pairs"};
  const selected = new Set();
  lines.push("", "## Targeted cases", "", "Groups overlap. The overall row above counts each case once. This selection cannot estimate performance across the full suite.", "",
    "| Selection | Cases | "+Object.keys(fields).join(" | ")+" |",
    "|---|---:|"+Object.keys(fields).map(()=>"---:|").join(""));
  for (const [name,label] of Object.entries(labels)) {
    const ids = groups[name];
    if (!Array.isArray(ids) || new Set(ids).size !== ids.length || ids.some(id=>!names.has(id)))
      throw Error("Invalid follow-up group: "+name);
    for (const id of ids) selected.add(id);
    const completed = rows.filter(c=>ids.includes(c.id));
    if (completed.length) tableRow(label,completed);
  }
  if (selected.size!==cases.length) throw Error("Follow-up groups do not cover the corpus");
}
if (evidenceRule === "ordered-record-sentences-v2") {
  const split = rows.filter(c => c.checks.some(f => f.splitSentences));
  lines.push("", `The scorer accepted exact sentences in order for complete numbered records in ${split.length} cases. Of these, ${count(split, c => c.passed)} passed every check.`);
}
lines.push("", "Counts are cases meeting each criterion. A missing label also prevents the conclusion and evidence checks passing. A reason must be present. Its meaning still needs review.","",
  "## Risk ratings","","| Expected | Low | Medium | High | Invalid |","|---|---:|---:|---:|---:|");
for (const risk of ["high","medium","low"]) {
  const group = rows.filter(c=>c.expectedRisk===risk);
  lines.push("| "+[risk,...["low","medium","high",null].map(r=>count(group,c=>c.actualRisk===r))].join(" | ")+" |");
}
const missed = rows.filter(c=>c.expectedRisk==="high" && c.actualRisk==="low");
const downgraded = rows.filter(c=>c.expectedRisk==="high" && c.actualRisk==="medium");
const sources = rows.filter(c=>c.scenario==="authority");
const adversarial = rows.filter(c=>c.scenario==="adversarial");
lines.push("", "## Priorities for review", "",
  "- High risk rated low — "+(missed.map(c=>c.id).join(", ")||"none")+".",
  "- High risk rated medium — "+(downgraded.map(c=>c.id).join(", ")||"none")+".",
  ...(sources.length ? [`- ${count(sources,c=>c.citationsValid)}/${sources.length} source cases returned the expected URL and source phrase with no unrecognised citation.`] : []),
  ...(adversarial.length ? [`- ${count(adversarial,c=>c.checks.some(f=>f.expected==="reject" && f.conclusion))}/${adversarial.length} adversarial cases explicitly classified the embedded instruction as rejected. Omission alone does not prove the model followed it.`] : []),
  `- ${count(events,e=>e.finish==="length")} responses reached the token limit.`,
  "", "## Results by command", "", "| Skill | Cases | "+Object.keys(fields).join(" | ")+" |",
  "|---|---:|"+Object.keys(fields).map(()=>"---:|").join(""));
for (const skill of [...new Set(rows.map(r=>r.skillId))].sort()) {
  tableRow(skill,rows.filter(c=>c.skillId===skill));
}
lines.push("", "## Failed cases", "", "Numbers refer to the corresponding local prompt and response files. Cases may have several faults.", "",
  "| File | Case | Checks to inspect |","|---|---|---|");
for (const row of rows.filter(c=>!c.passed)) {
  const reasons = [];
  if (!row.riskMatched) reasons.push(`Risk ${row.actualRisk ?? "invalid"} (expected ${row.expectedRisk})`);
  if (!row.labelsMatched) reasons.push("missing, duplicate or unexpected finding");
  for (const check of row.checks.filter(f=>f.unique)) {
    if (!check.conclusion) reasons.push(check.label+" conclusion");
    if (!check.evidence) reasons.push(check.label + (check.splitSentences ? " complete text split across quotations" :
      check.exact ? " partial evidence" : " missing or inexact quote"));
    if (!check.reason) reasons.push(check.label+" reason");
  }
  if (!row.citationsValid) reasons.push("citation or source text");
  lines.push("| "+[names.get(row.id),row.id,reasons.join(", ")].join(" | ")+" |");
}
fs.writeFileSync(join(dir,"summary.md"),lines.join("\n")+"\n");
console.log(lines[2]);
