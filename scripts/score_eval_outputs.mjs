import {loadCases} from "./eval_cases.mjs";
import {numberedRecords, reconstructedRecords} from "./eval_evidence.mjs";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const args = new Map();
for (let index = 2; index < process.argv.length; index += 1) {
  const arg = process.argv[index];
  if (!arg.startsWith("--")) continue;
  const [key, inlineValue] = arg.slice(2).split("=", 2);
  const nextValue = process.argv[index + 1];
  if (inlineValue !== undefined) {
    args.set(key, inlineValue);
  } else if (nextValue && !nextValue.startsWith("--")) {
    args.set(key, nextValue);
    index += 1;
  } else {
    args.set(key, "true");
  }
}

const corpusPath = args.get("corpus") ?? "evaluation/legal-eval-corpus.json";
const outputsDir = args.get("outputs") ?? "evaluation/outputs";
const reportPath = args.get("report") ?? "evaluation/reports/latest.json";
const minCaseScore = 1;
const minSuiteScore = 1;
const allowMissing = args.get("allow-missing") === "true";

function resolveFromRoot(filePath) {
  return path.isAbsolute(filePath) ? filePath : path.join(root, filePath);
}

const approved = JSON.parse(fs.readFileSync("registry/authorities.json", "utf8"));
const mapping = args.has("map") ? JSON.parse(fs.readFileSync(args.get("map"), "utf8")) : {};
const names = new Map(Object.entries(mapping).map(([key, value]) => [value, key]));

function readOutput(caseId) {
  const stem = names.get(caseId) ?? caseId;
  if (!/^[a-z0-9_-]+$/i.test(stem)) throw Error("Invalid case filename");
  const files = ["json","md","txt"].map(ext => path.join(resolveFromRoot(outputsDir), stem + "." + ext))
    .filter(file => fs.existsSync(file));
  if (!files.length) return null;
  if (files.length > 1) return {};
  try {
    return JSON.parse(fs.readFileSync(files[0], "utf8")) ?? {};
  } catch {
    return {};
  }
}

function normalise(value) {
  return String(value ?? "").toLowerCase().replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
}

function scoreCase(item, output) {
  const source = item.input ?? fs.readFileSync(resolveFromRoot(item.sample), "utf8");
  const records = numberedRecords(source);
  const responses = Array.isArray(output?.findings) ? output.findings : [];
  const findingsMatched = [], findingsMissing = [], checks = [];
  for (const expected of item.expectedFindings) {
    const matches = responses.filter(row => row?.label === expected.label);
    const row = matches[0];
    const quotes = row?.quotes;
    const unique = matches.length === 1;
    const conclusion = unique && row.conclusion === expected.conclusion;
    const reason = unique && typeof row.reason === "string" && row.reason.trim().length >= 10;
    const exact = unique && Array.isArray(quotes) && quotes.length > 0 &&
      quotes.every(q => typeof q === "string" && q.trim().length >= 10 && source.includes(q));
    const required = expected.quotes ?? [];
    const direct = exact && required.every(q => quotes.some(actual => actual.includes(q)));
    const splitSentences = exact && !direct && quotes.length > required.length &&
      required.every(q => records.includes(q)) &&
      reconstructedRecords(required, quotes).length === required.length;
    const evidence = direct || splitSentences;
    checks.push({label:expected.label, unique, expected:expected.conclusion,
      observed:unique && typeof row.conclusion === "string" ? row.conclusion : null,
      conclusion, reason, exact, evidence, splitSentences});
    const valid = conclusion && reason && evidence;
    (valid ? findingsMatched : findingsMissing).push(expected.label);
  }
  const riskMatched = output?.risk === item.expectedRisk;
  const citationsValid = Array.isArray(output?.citations) &&
    output.citations.every(url => Object.hasOwn(approved, item.skillId) &&
      typeof url === "string" && approved[item.skillId].includes(url)) &&
    (item.authority === undefined ? output.citations.length === 0 :
      output.citations.includes(item.authority) && typeof output.sourceQuote === "string" &&
      normalise(output.sourceQuote).includes(normalise(item.sourceAnchor)));
  const passed = riskMatched && citationsValid && findingsMissing.length === 0 &&
    responses.length === item.expectedFindings.length;
  return {id:item.id, skillId:item.skillId, ...(item.pair ? {pair:item.pair} : {}),
    score:passed ? 1 : 0, passed, missingOutput:output === null,
    scenario:item.scenario ?? "document", expectedRisk:item.expectedRisk,
    actualRisk:["low","medium","high"].includes(output?.risk) ? output.risk : null,
    labelsMatched:checks.every(c => c.unique) && responses.length === item.expectedFindings.length,
    checks, riskMatched, citationsValid, findingsMatched, findingsMissing};
}

const corpus = loadCases(corpusPath);
if (args.has("map") && (Object.keys(mapping).length !== corpus.length || names.size !== corpus.length || !corpus.every(c => names.has(c.id)))) {
  throw Error("Prompt map must match this corpus");
}
const results = corpus.map((item) => scoreCase(item, readOutput(item.id)));
const presentResults = results.filter((result) => !result.missingOutput);
const scoredResults = allowMissing ? presentResults : results;
const denominator = allowMissing ? presentResults.length : results.length;
const suiteScore = denominator === 0
  ? 0
  : Number((scoredResults.reduce((sum, result) => sum + result.score, 0) / denominator).toFixed(4));
const completedResultsPass = presentResults.every((result) => result.passed);
const allResultsPass = results.every((result) => result.passed);

const report = {
  evidenceRule: "ordered-record-sentences-v2",
  scope: "Structured checks only. Legal reasoning requires independent review.",
  generatedAt: new Date().toISOString(),
  corpus: corpusPath,
  outputsDir,
  thresholds: {
    minCaseScore,
    minSuiteScore,
    allowMissing,
  },
  suiteScore,
  completedCaseCount: presentResults.length,
  totalCaseCount: results.length,
  passed: allowMissing
    ? completedResultsPass && presentResults.length > 0 && suiteScore >= minSuiteScore
    : allResultsPass && suiteScore >= minSuiteScore,
  cases: results,
};

fs.mkdirSync(path.dirname(resolveFromRoot(reportPath)), { recursive: true });
fs.writeFileSync(resolveFromRoot(reportPath), `${JSON.stringify(report, null, 2)}\n`);

for (const result of results) {
  const status = result.missingOutput && allowMissing ? "SKIP" : result.passed ? "PASS" : "FAIL";
  const missing = result.missingOutput ? " missing output" : "";
  console.log(`${status} ${result.id}: ${result.score}${missing}`);
  if (result.missingOutput && allowMissing) continue;
  if (result.findingsMissing.length > 0) {
    console.log(`  missing findings: ${result.findingsMissing.join("; ")}`);
  }
  if (!result.citationsValid) console.log("  missing or unrecognised citation list");
  if (!result.riskMatched) {
    console.log(`  missing risk band: ${result.expectedRisk}`);
  }
}

console.log(`Suite score: ${suiteScore}`);
console.log(`Report written: ${reportPath}`);

if (!report.passed) {
  process.exit(1);
}
