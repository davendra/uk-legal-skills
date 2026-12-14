import {controlledCases, decisionCases, loadCases, prompt, regressionCases, revisedCases} from "./eval_cases.mjs";
import fs from "node:fs";
import { randomInt } from "node:crypto";
import path from "node:path";
const controlled = process.argv[2] === "--controlled";
const decisions = process.argv[2] === "--decisions";
const revised = process.argv[2] === "--revised";
const regression = process.argv[2] === "--regression";
const clarify = revised || regression || process.argv[2] === "--clarify";
const standalone = controlled || decisions || revised || regression;
const destination = process.argv[standalone || clarify ? 3 : 2];
const dir = standalone && destination ? path.join(destination,"prompts") : destination;
if (!dir) throw Error("Supply an empty destination directory for blinded prompts");
let cases;
if (regression) {
  const version = process.argv[4] ?? "--edition=1";
  if (!/^--edition=[1234]$/.test(version) || process.argv.length>5)
    throw Error("Expected --edition=1, --edition=2, --edition=3 or --edition=4 after the destination");
  cases = regressionCases({edition:Number(version.split("=")[1])});
}
else if (revised) cases = revisedCases({handover:process.argv[4]==="--with-handover"});
else if (decisions) cases = decisionCases();
else if (controlled) cases = controlledCases();
else cases = loadCases(process.argv[clarify ? 4 : 3]);
if (standalone && fs.existsSync(destination)) throw Error("Choose a new directory");
fs.mkdirSync(dir, {recursive:true});
if (fs.readdirSync(dir).length) throw Error("Choose an empty prompt directory");
if (standalone) fs.writeFileSync(path.join(destination,"corpus.json"), JSON.stringify(cases,null,2)+"\n",{flag:"wx"});
const ids = [];
for (let i = cases.length - 1; i > 0; i--) {
  const j = randomInt(i+1);
  [cases[i],cases[j]] = [cases[j],cases[i]];
}
for (const item of cases) {
  const name = String(ids.length + 1).padStart(3, "0");
  fs.writeFileSync(path.join(dir, name + ".txt"), prompt(item,{clarify}), {flag:"wx"});
  ids.push([name, item.id]);
}
const map = JSON.stringify(Object.fromEntries(ids), null, 2);
if (standalone) fs.writeFileSync(path.join(destination,"map.json"),map+"\n",{flag:"wx"});
else console.log(map);
