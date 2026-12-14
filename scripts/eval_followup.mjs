// Prepare a diagnostic subset from a frozen run. Send only the numbered prompts to the model.
import fs from "node:fs";
import {join} from "node:path";
import {controlledCases, loadCases, prompt} from "./eval_cases.mjs";

const failuresOnly = process.argv[2] === "--failures";
const [baseline, target] = process.argv.slice(failuresOnly ? 3 : 2);
if (!baseline || !target) throw Error("Supply a completed run directory and a new destination");
const read = file => JSON.parse(fs.readFileSync(join(baseline,file),"utf8"));
const map = read("map.json");
const report = read("results.json").cases;
const flagged = new Set(failuresOnly ? [] : read("consistency.json").cases.map(row => map[row.id]));
const corpus = loadCases();
const entries = new Map(corpus.map(c => [c.id, c]));
const originals = new Map(Object.entries(map).map(([k,v])=>[v,k]));
if (report.length !== corpus.length || new Set(report.map(row=>row.id)).size !== corpus.length ||
    originals.size !== corpus.length || Object.keys(map).length !== corpus.length || flagged.has(undefined))
  throw Error("Baseline coverage mismatch");
const selected = new Set();
const groups = {missed:[],severe:[],comparisons:[],controls:[]};
for (const row of report) {
  const item = entries.get(row.id);
  const id = originals.get(row.id);
  if (!item || !/^\d+$/.test(id) || row.missingOutput || row.expectedRisk !== item.expectedRisk ||
      prompt(item)!==fs.readFileSync(join(baseline,"prompts",id+".txt"),"utf8"))
    throw Error("Changed or incomplete baseline: "+row.id);
  if (failuresOnly) {
    if (typeof row.passed !== "boolean") throw Error("Missing score: "+row.id);
    if (!row.passed) selected.add(row.id);
    continue;
  }
  if (!row.passed && !flagged.has(row.id)) groups.missed.push(row.id);
  if (row.expectedRisk === "high" && row.actualRisk === "low") {
    groups.severe.push(row.id);
    const counterpart = corpus.find(c=>c.skillId===item.skillId && c.scenario==="correct");
    if (!counterpart) throw Error("Missing comparison for " + row.id);
    groups.comparisons.push(counterpart.id);
  }
}
if (failuresOnly) {
  if (!selected.size) throw Error("No failed cases to repeat");
  const repeat = corpus.filter(item => selected.has(item.id));
  const controls = controlledCases(corpus).filter(item => item.scenario === "ambiguous" &&
    selected.has(item.id.replace(/-control$/, "-ambiguous")));
  fs.mkdirSync(target);
  fs.writeFileSync(join(target,"corpus.json"), JSON.stringify(repeat,null,2)+"\n",{flag:"wx"});
  if (controls.length) {
    fs.mkdirSync(join(target,"controls"));
    fs.writeFileSync(join(target,"controls","corpus.json"), JSON.stringify(controls,null,2)+"\n",{flag:"wx"});
  }
  console.log("Failed cases",repeat.length,"Separate conflict controls",controls.length);
  process.exit(0);
}
for (const group of Object.values(groups)) for (const id of group) selected.add(id);
for (const control of controlledCases(corpus)) {
  if (control.scenario !== "ambiguous" ||
      !groups.missed.includes(control.id.replace(/-control$/, "-ambiguous"))) continue;
  entries.set(control.id,control);
  selected.add(control.id);
  groups.controls.push(control.id);
}
fs.mkdirSync(target);
for (const [name,content] of Object.entries({corpus:[...selected].map(id=>entries.get(id)),groups}))
  fs.writeFileSync(join(target,name+".json"),JSON.stringify(content,null,2)+"\n",{flag:"wx"});
console.log("Distinct cases",selected.size);
