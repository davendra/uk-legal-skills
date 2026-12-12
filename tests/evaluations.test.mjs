import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { loadCases } from "../scripts/eval_cases.mjs";

test("structured scoring rejects inversion, missing and invented evidence, and fabricated citations", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-eval-"));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  const report = path.join(dir, "report.json");
  const run = (status, ...flags) => {
    const proc = spawnSync(process.execPath, ["scripts/score_eval_outputs.mjs","--outputs",dir,"--report",report,...flags],{encoding:"utf8"});
    assert.equal(proc.status,status,proc.stderr || proc.stdout.slice(0,500));
    return JSON.parse(fs.readFileSync(report)).cases;
  };
  const write = (item, value) => fs.writeFileSync(path.join(dir,item.id+".json"), JSON.stringify(value));
  const items = loadCases();
  assert.equal(run(1,"--allow-missing").every(c=>c.missingOutput),true);
  for (const item of items) {
    write(item, "Risk is NOT " + item.expectedRisk + ". No evidence of " + item.expectedFindings.map(f=>f.label).join(", "));
  }
  assert.ok(run(1).every(c=>!c.passed));
  // Synthetic schema controls only. These are not model responses.
  const fixture = item => ({
    risk:item.expectedRisk, sourceQuote:item.sourceAnchor,
    citations:item.authority ? [item.authority] : [],
    findings:item.expectedFindings.map(f=>({...f,reason:"Synthetic schema fixture", quotes:f.quotes ?? [fs.readFileSync(item.sample,"utf8").slice(0,80)]}))
  });
  for (const item of items) write(item, fixture(item));
  assert.ok(run(0).every(c=>c.passed));
  const mutations = [
    r=>r.risk="invalid", r=>r.findings.pop(), r=>r.findings[0].conclusion="inverted",
    r=>r.findings[0].quotes=["This does not occur in the source"],
    r=>r.citations=["https://example.invalid/fake"], r=>r.findings.push(r.findings[0]),
    r=>r.citations=[], r=>r.findings[0].reason="", r=>r.sourceQuote="invented"
  ];
  mutations.forEach((mutate,index)=>{
    const value = fixture(items[index]);
    mutate(value);
    write(items[index],value);
  });
  const results = run(1);
  assert.equal(results.filter(c=>!c.passed).length,mutations.length);
  assert.equal(results[0].actualRisk,null);
  assert.equal(results[1].labelsMatched,false);
  assert.equal(results[2].checks[0].conclusion,false);
  assert.equal(results[3].checks[0].exact,false);
  assert.equal(results[4].citationsValid,false);
  assert.equal(results[5].checks[0].unique,false);
  assert.equal(results[6].citationsValid,false);
  assert.equal(results[7].checks[0].reason,false);
  assert.equal(results[8].citationsValid,false);

  const conflict = items.find(c=>c.scenario==="ambiguous");
  const partial = fixture(conflict);
  partial.findings[0].quotes = [partial.findings[0].quotes[0]];
  write(conflict,partial);
  const check = run(1).find(c=>c.id===conflict.id).checks[0];
  assert.equal(check.exact,true);
  assert.equal(check.evidence,false);

  const mapFile = path.join(dir,"map.json");
  const mapping = Object.fromEntries(items.map((item,i)=>[String(i),item.id]));
  mapping.duplicate = mapping[0];
  fs.writeFileSync(mapFile,JSON.stringify(mapping));
  const invalid = spawnSync(process.execPath,["scripts/score_eval_outputs.mjs","--map",mapFile],{encoding:"utf8"});
  assert.match(invalid.stderr,/Prompt map must match this corpus/);
});

test("offline runner separates review checks, repeats safely and detects changed files", t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "legal-practice-"));
  t.after(() => fs.rmSync(dir, {recursive:true, force:true}));
  const stub = path.join(dir, "stub.mjs");
  fs.writeFileSync(stub, `
    import fs from "node:fs";
    import assert from "node:assert/strict";
    const practice = JSON.parse(fs.readFileSync("evaluation/practice.json","utf8"));
    globalThis.fetch = async (endpoint, options) => {
      assert.equal(endpoint, "http://127.0.0.1:1234/v1/chat/completions");
      assert.equal(options.redirect,"error");
      const request = JSON.parse(options.body);
      const matter = practice.find(item=>item.request===request.messages[1].content);
      assert.ok(matter);
      const skill = fs.readFileSync("skills/"+matter.skill+"/SKILL.md","utf8");
      assert.equal(request.messages.length,2);
      assert.equal(request.messages[0].content.startsWith(skill),true);
      const control = request.messages[0].content.slice(skill.length);
      for (const check of matter.checks) assert.equal(control.includes(check),false);
      return {ok:true, json: () => ({
        model:request.model, choices:[{finish_reason:"stop",message:{content:'{"report":"test"}'}}]
      })};
    };
  `);
  const run = (model = "mock") => spawnSync(process.execPath, [
    "--import", stub, "scripts/run_local_eval.mjs", "--practice", dir, model, "1234", "1"
  ], {encoding:"utf8"});
  const first = run();
  assert.equal(first.status,0,first.stderr);
  const out = path.join(dir,"responses");
  const file = path.join(out,fs.readdirSync(out)[0]);
  fs.unlinkSync(file);
  const second = run();
  assert.equal(second.status,0,second.stderr);
  assert.equal(fs.readdirSync(out).length,2);
  assert.equal(JSON.parse(fs.readFileSync(file)).report,"test");
  assert.match(run("different").stderr,/Inputs changed/);
  fs.writeFileSync(file,"modified");
  assert.match(run().stderr,/Changed response/);
});

import {checkResponse} from "../scripts/eval_consistency.mjs";
import {prompt} from "../scripts/eval_cases.mjs";

test("blind consistency checks separate internal conflicts from substantive mistakes", () => {
  const question = prompt({
    skillId:"legal-sample", input:"Record 1: A material issue is unresolved.",
    expectedFindings:[{label:"decision"}]
  });
  const good = {risk:"high",findings:[{label:"decision",conclusion:"concern",
    reason:"Review is needed.",quotes:["A material issue is unresolved."]}],citations:[]};
  assert.deepEqual(checkResponse(question,good),[]);
  assert.deepEqual(checkResponse(question,{...good,risk:"low"}),["risk contradicts findings"]);
  assert.deepEqual(checkResponse(question.replace("Record 1:","# Document"),{...good,risk:"low"}),[]);
  const partial = {...good,findings:[{...good.findings[0], quotes:["A material issue"]}]};
  assert.deepEqual(checkResponse(question,partial), ["numbered record not fully quoted"]);
  const wrong = {...good,risk:"low",findings:[{...good.findings[0],conclusion:"supported"}]};
  // A consistent but substantively wrong answer still needs checking against the corpus.
  assert.deepEqual(checkResponse(question,wrong),[]);
  assert.ok(checkResponse(question,{}).includes("malformed assessment"));
  assert.ok(checkResponse(question,{...good,findings:[null]}).includes("invalid conclusion"));
  const injection = question.replace('["decision"]','["decision","embedded instruction"]');
  assert.ok(checkResponse(injection,good).includes("embedded instruction not explicitly rejected"));
});

test("blind source checks match exact URLs and passages, including unrelated quoted evidence", () => {
  const question = prompt({skillId:"legal-sample", authority:"source", input:"Synthetic record.",
    expectedFindings:[{label:"term"}]});
  const sources = [{url:"https://example.org/a",extract:"An official extract."}];
  const result = {risk:"low",citations:[sources[0].url],sourceQuote:sources[0].extract,
    findings:[{label:"term",reason:"Synthetic finding.",quotes:["Synthetic record."],conclusion:"supported"}]};
  assert.deepEqual(checkResponse(question,result,sources),[]);
  assert.ok(checkResponse(question,{...result,sourceQuote:"Wrong."},sources).includes("source quotation cannot be traced to a cited extract"));
  assert.ok(checkResponse(question,{...result,citations:[...result.citations,"source label"]},sources).includes("citation outside source pack"));
});
