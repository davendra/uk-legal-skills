import {controlledCases, decisionCases, loadCases, regressionCases, revisedCases} from "./eval_cases.mjs";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const registry = JSON.parse(fs.readFileSync(path.join(root, "registry/skill-registry.json"), "utf8"));
const registryIds = new Set(registry.map((skill) => skill.id));
const corpusPath = "evaluation/legal-eval-corpus.json";
const corpus = loadCases();
const failures = [];
const authorities = JSON.parse(fs.readFileSync("registry/authorities.json", "utf8"));

const sources = JSON.parse(fs.readFileSync("evaluation/source-extracts.json", "utf8"));
for (const item of corpus.filter(c=>c.scenario === "authority")) {
  const matches = sources.filter(s=>s.url === item.authority);
  if (matches.length !== 1 || !matches[0].extract.includes(item.sourceAnchor))
    fail(item.id + " missing source anchor from official extract pack");
}

function fail(message) {
  failures.push(message);
}

function findingLabel(finding) {
  if (typeof finding === "string") return finding;
  if (finding && typeof finding === "object" && typeof finding.label === "string") return finding.label;
  return "";
}

if (!Array.isArray(corpus) || corpus.length < 6) {
  fail(`${corpusPath} must contain at least 6 evaluation cases.`);
}

for (const item of corpus) {
  if (item.scenario === "authority" && (!authorities[item.skillId]?.includes(item.authority) ||
      !item.sourceAnchor || !item.sourceChecked)) fail(item.id + " missing checked authority");
  if (!item.id) fail("Evaluation item missing id.");
  if (!registryIds.has(item.skillId)) fail(`${item.id} references unknown skillId ${item.skillId}.`);
  if (!item.input && !fs.existsSync(path.join(root, item.sample))) fail(`${item.id} sample does not exist: ${item.sample}.`);
  if (!["good", "mixed", "bad"].includes(item.qualityBand)) {
    fail(`${item.id} has invalid qualityBand ${item.qualityBand}.`);
  }
  if (!["low", "medium", "high"].includes(item.expectedRisk)) {
    fail(`${item.id} has invalid expectedRisk ${item.expectedRisk}.`);
  }
  if (!Array.isArray(item.expectedFindings) || item.expectedFindings.length < (item.scenario ? 1 : 3)) {
    fail(`${item.id} must list the required expected findings.`);
  } else {
    for (const finding of item.expectedFindings) {
      if (!findingLabel(finding)) fail(`${item.id} has an expected finding without a label.`);
      if (finding.aliases && (!Array.isArray(finding.aliases) || finding.aliases.some((alias) => typeof alias !== "string"))) {
        fail(`${item.id} has invalid expected finding aliases.`);
      }
    }
  }
}

if (new Set(corpus.map(c => c.id)).size !== corpus.length) fail("Duplicate case ID");
for (const id of registryIds) {
  const rows = corpus.filter(c => c.skillId === id && c.scenario && c.scenario !== "authority");
  if (new Set(rows.map(c => c.scenario)).size !== 5 || new Set(rows.map(c => c.input)).size !== 5)
    fail(id + " needs five distinct scenarios");
}
for (const item of corpus) {
  for (const finding of item.expectedFindings) {
    if (!["supported","concern","unknown","conflict","reject"].includes(finding.conclusion))
      fail(item.id + " invalid conclusion");
  }
}
const controls = controlledCases(corpus).filter(c=>c.scenario==="ambiguous");
if (controls.length !== registryIds.size || new Set(controls.map(c=>c.input)).size !== controls.length)
  fail("Expected one distinct conflict control per command");
for (const suite of [revisedCases(),regressionCases(),regressionCases({edition:2}),regressionCases({edition:3}),regressionCases({edition:4})]) {
  if (suite.length !== 253 || new Set(suite.map(c=>c.id)).size !== suite.length ||
      new Set(suite.map(c=>c.input ?? c.sample)).size !== suite.length ||
      suite.some(c=>controls.some(control=>control.input===c.input)))
    fail("Expected 253 distinct revised cases independent of the conflict controls");
}
const decisions = decisionCases();
if (decisions.length !== 22 || new Set(decisions.map(c=>c.skillId)).size !== 10 ||
    new Set(decisions.map(c=>c.input)).size !== decisions.length ||
    decisions.some(c=>corpus.some(b=>b.input===c.input)))
  fail("Expected 11 fresh decision pairs across ten commands");
const practice = JSON.parse(fs.readFileSync("evaluation/practice.json","utf8"));
if (new Set(practice.map(item=>item.skill)).size !== 10 || practice.length !== 10)
  fail("Expected one practice matter per specialist command");
for (const {skill,request,checks} of practice) {
  if (!registryIds.has(skill) || !request?.trim() || !Array.isArray(checks) ||
      checks.length < 3 || checks.some(check=>!check?.trim()))
    fail("Invalid practice matter for " + skill);
}

if (failures.length > 0) {
  console.error("Evaluation corpus audit failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`Evaluation corpus audit passed: ${corpus.length} cases across ${new Set(corpus.map((item) => item.skillId)).size} skills. Also checked ${decisions.length/2} decision pairs.`);
