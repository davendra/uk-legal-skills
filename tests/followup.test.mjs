import {createHash} from "node:crypto";
import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {decisionCases, loadCases, prompt} from "../scripts/eval_cases.mjs";

const write = (dir,name,data) => fs.writeFileSync(join(dir,name+".json"), JSON.stringify(data));
const read = (dir,name) => JSON.parse(fs.readFileSync(join(dir,name+".json"),"utf8"));
const run = (...args) => spawnSync(process.execPath,args,{encoding:"utf8"});

test("diagnostics preserve questions, deduplicate overlapping groups and reject drift", t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-followup-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const cases = loadCases();
  const source = join(base,"prompts");
  const destination = join(base,"repeat");
  fs.mkdirSync(source);
  const map = {};
  for (const [i,item] of cases.entries()) {
    map[i] = item.id;
    fs.writeFileSync(join(source,i+".txt"),prompt(item));
  }
  write(base,"map",map);
  const results = cases.map(({id,expectedRisk})=>({
    id,expectedRisk,actualRisk:id==="terms-incorrect"?"low":expectedRisk,
    passed:!id.startsWith("terms-"),missingOutput:false,
  }));
  write(base,"results",{cases:results});
  write(base,"consistency",{cases:[]});
  const make = target=>run("scripts/eval_followup.mjs",base,target);
  const first = make(destination);
  assert.equal(first.status,0,first.stderr);
  const suite = read(destination,"corpus");
  const groups = read(destination,"groups");
  assert.deepEqual(groups.severe,["terms-incorrect"]);
  assert.deepEqual(groups.comparisons,["terms-correct"]);
  assert.equal(groups.missed.length,5);
  assert.equal(suite.length,groups.controls.length+5);
  assert.equal(new Set(suite.map(item=>item.id)).size,suite.length);
  for (const item of suite) {
    if (groups.controls.includes(item.id)) {
      assert.equal(item.expectedFindings[0].conclusion,"conflict");
      assert.equal(new Set(item.expectedFindings[0].quotes).size,2);
      for (const text of item.expectedFindings[0].quotes) assert.ok(item.input.includes(text));
    } else assert.deepEqual(item,cases.find(x=>x.id===item.id));
  }
  const generate = run("scripts/eval_prompts.mjs",join(destination,"prompts"),join(destination,"corpus.json"));
  assert.equal(generate.status,0,generate.stderr);
  const generated = JSON.parse(generate.stdout);
  assert.equal(Object.keys(generated).length,suite.length);
  for (const [key,id] of Object.entries(generated)) {
    const text = fs.readFileSync(join(destination,"prompts",key+".txt"),"utf8");
    assert.equal(text,prompt(suite.find(c=>c.id===id)));
    assert.ok(!text.includes(id));
  }
  fs.appendFileSync(join(source,"0.txt"),"changed");
  assert.match(make(join(base,"drift")).stderr,/Changed or incomplete baseline/);
});

test("evidence-first changes field order without including expected answers",t=>{
  const dir = fs.mkdtempSync(join(tmpdir(),"legal-order-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const stub = join(dir,"stub.mjs");
  fs.writeFileSync(stub,`
    import assert from "node:assert/strict";
    globalThis.fetch = async (url, opts) => {
      const body = JSON.parse(opts.body);
      const schema = body.response_format.json_schema.schema;
      assert.deepEqual(Object.keys(schema.properties),["findings","risk","citations"]);
      assert.deepEqual(Object.keys(schema.properties.findings.items.properties),["label","quotes","reason","conclusion"]);
      assert.equal(body.messages.length,2);
      assert.ok(!opts.body.includes("PRIVATE_ANSWER"));
      assert.equal(body.messages[1].content,"legal-terms\\n\\nSynthetic record");
      return {ok:true,json:()=>({model:body.model,choices:[{message:{content:"{}"},finish_reason:"stop"}]})};
    };
  `);
  fs.mkdirSync(join(dir,"prompts"));
  fs.writeFileSync(join(dir,"prompts","001.txt"),"legal-terms\n\nSynthetic record");
  write(dir,"corpus",[{expectedRisk:"PRIVATE_ANSWER"}]);
  write(dir,"map",{"001":"PRIVATE_ANSWER"});
  const invoke = (...args)=>run("--import",stub,"scripts/run_local_eval.mjs",...args,dir,"mock");
  const first = invoke("--evidence-first");
  assert.equal(first.status,0,first.stderr);
  assert.match(invoke().stderr,/Inputs changed/);

  // An overlapping selection must report one result, with no empty task statistics.
  write(dir,"groups",{missed:["PRIVATE_ANSWER"],severe:["PRIVATE_ANSWER"],comparisons:[],controls:[]});
  write(dir,"results",{cases:[{id:"PRIVATE_ANSWER",skillId:"legal-terms",scenario:"incorrect",
    expectedRisk:"high",actualRisk:null,passed:false,checks:[]}]});
  const summarise = ()=>run("scripts/eval_summary.mjs",dir);
  const result = summarise();
  assert.equal(result.status,0,result.stderr);
  const report = fs.readFileSync(join(dir,"summary.md"),"utf8");
  assert.match(report,/0 of 1 completed cases/);
  assert.match(report,/High rated low originally/);
  assert.doesNotMatch(report,/0\/0|pack of official extracts/);
  fs.writeFileSync(join(dir,"responses","001.json"),"changed");
  assert.match(summarise().stderr,/Cannot match output/);
});

test("the paired suite changes only 48 conflicts and preserves the original task", t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-controls-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const dir = join(base,"paired");
  const make = ()=>run("scripts/eval_prompts.mjs","--controlled",dir);
  const result = make();
  assert.equal(result.status,0,result.stderr);
  assert.match(make().stderr,/Choose a new directory/);
  const baseline = loadCases();
  const suite = read(dir,"corpus");
  const map = read(dir,"map");
  assert.equal(suite.length,253);
  assert.equal(suite.length,baseline.length);
  assert.deepEqual(Object.values(map).sort(),suite.map(item=>item.id).sort());
  const changed = new Set();
  for (const [i,item] of suite.entries()) {
    const original = baseline[i];
    if (original.scenario !== "ambiguous") {
      assert.deepEqual(item,original);
      continue;
    }
    changed.add(item.skillId);
    assert.equal(item.id,original.id.replace(/-ambiguous$/, "-control"));
    const quotes = item.expectedFindings[0].quotes;
    assert.equal(new Set(quotes).size,2);
    assert.equal(item.input,"Record 1: "+quotes[0]+"\nRecord 2: "+quotes[1]);
    assert.notEqual(item.input,original.input);
    assert.deepEqual(item,{...original,id:item.id,input:item.input,
      expectedFindings:[{...original.expectedFindings[0],quotes}]});
  }
  assert.equal(changed.size,48);
  for (const [name,id] of Object.entries(map)) {
    const body = fs.readFileSync(join(dir,"prompts",name+".txt"),"utf8");
    assert.equal(body,prompt(suite.find(c=>c.id===id)));
    assert.ok(!body.includes(id) && !body.includes('"expectedRisk"'));
  }
});

test("split sentences remain strict failures and are distinct from omissions", t=>{
  const dir = fs.mkdtempSync(join(tmpdir(),"legal-split-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const item = loadCases().find(c=>c.id==="dispute-incomplete");
  write(dir,"corpus",[item]);
  const check = quotes=>{
    write(dir,item.id,{risk:item.expectedRisk,citations:[],findings:[
      {...item.expectedFindings[0],reason:"No record was supplied.",quotes}]});
    const scored = run("scripts/score_eval_outputs.mjs","--corpus",join(dir,"corpus.json"),
      "--outputs",dir,"--report",join(dir,"results.json"));
    assert.equal(scored.status,1,scored.stderr);
    return read(dir,"results").cases[0].checks[0];
  };
  const sentences = item.expectedFindings[0].quotes[0].split(/(?<=\.) /);
  assert.equal(check(sentences).splitSentences,true);
  assert.equal(check(sentences.slice(1)).splitSentences,false);
  assert.equal(check(sentences.reverse()).splitSentences,false);
});

test("decision pairs hide the alternative and distinguish classification from exact evidence",t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-decisions-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const dir = join(base,"run");
  const build = ()=>run("scripts/eval_prompts.mjs","--decisions",dir);
  const result = build();
  assert.equal(result.status,0,result.stderr);
  assert.match(build().stderr,/Choose a new directory/);
  const suite = read(dir,"corpus");
  const map = read(dir,"map");
  const pairs = read("evaluation","decision-pairs");
  assert.equal(suite.length,pairs.length*2);
  assert.throws(()=>decisionCases([pairs[0],pairs[0]]),/Invalid decision pair/);
  assert.throws(()=>decisionCases([{...pairs[0],concern:pairs[0].supported}]),/Invalid decision pair/);
  const requests = [], events = [];
  fs.mkdirSync(join(dir,"responses"));
  for (const [id,key] of Object.entries(map)) {
    const item = suite.find(c=>c.id===key);
    const pair = pairs.find(c=>c.id===item.pair);
    const body = fs.readFileSync(join(dir,"prompts",id+".txt"),"utf8");
    const correct = item.scenario==="correct";
    assert.equal(body,prompt(item));
    assert.ok(body.includes(pair.facts) && body.includes(correct?pair.supported:pair.concern));
    assert.ok(!body.includes(correct?pair.concern:pair.supported) && !body.includes(key));
    // Synthetic grading fixtures. Deliberately omit one quote from one valid classification.
    const finding = {...item.expectedFindings[0],reason:"Synthetic schema fixture"};
    if (item.pair===pairs[0].id && correct) finding.quotes=finding.quotes.slice(0,1);
    const data = JSON.stringify({findings:[finding],risk:item.expectedRisk,citations:[]});
    fs.writeFileSync(join(dir,"responses",id+".json"),data);
    requests.push({id,skill:item.skillId});
    events.push({id,skill:item.skillId,sha256:createHash("sha256").update(data).digest("hex")});
  }
  write(dir,"requests",{model:"fixture",cases:requests});
  fs.writeFileSync(join(dir,"events.jsonl"),events.map(e=>JSON.stringify(e)).join("\n")+"\n");
  const grade = run("scripts/score_eval_outputs.mjs","--corpus",join(dir,"corpus.json"),"--map",
    join(dir,"map.json"),"--outputs",join(dir,"responses"),"--report",join(dir,"results.json"));
  assert.equal(grade.status,1,grade.stderr);
  const summary = run("scripts/eval_summary.mjs",dir);
  assert.equal(summary.status,0,summary.stderr);
  const text = fs.readFileSync(join(dir,"summary.md"),"utf8");
  assert.match(text,/Both answers passed in 10 of 11 completed pairs/);
  assert.match(text,/In 11 pairs both answers had the required label/);
});

test("decision review changes only the role instructions and keeps both answers blinded", t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-roles-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const stub = join(base,"stub.mjs");
  fs.writeFileSync(stub,`
    import fs from "node:fs";
    import {join} from "node:path";
    globalThis.fetch = async (url, opts) => {
      fs.writeFileSync(join(process.argv[3],"sent.json"),opts.body);
      const {model} = JSON.parse(opts.body);
      return {ok:true,json:()=>({model,choices:[{message:{content:"{}"},finish_reason:"stop"}]})};
    };
  `);
  const [item,other] = decisionCases();
  const send = (mode,question)=>{
    const dir = join(base,mode+question.length);
    fs.mkdirSync(join(dir,"prompts"),{recursive:true});
    fs.writeFileSync(join(dir,"prompts","001.txt"),question);
    write(dir,"corpus",[{secret:"DO_NOT_TRANSMIT",otherAnswer:other.input}]);
    write(dir,"map",{"001":"DO_NOT_TRANSMIT"});
    return [run("--import",stub,"scripts/run_local_eval.mjs",mode,dir,"mock"),dir];
  };
  const [a,first] = send("--evidence-first",prompt(item));
  const [b,second] = send("--assess-decision",prompt(item));
  assert.equal(a.status,0,a.stderr);
  assert.equal(b.status,0,b.stderr);
  const before = read(first,"sent"), after = read(second,"sent");
  assert.equal(after.messages[1].content,prompt(item));
  assert.ok(after.messages[0].content.startsWith(before.messages[0].content));
  assert.match(after.messages[0].content,/Record 1 is the verified background/);
  assert.ok(!JSON.stringify(after).includes("DO_NOT_TRANSMIT"));
  assert.ok(!JSON.stringify(after).includes(other.expectedFindings[0].quotes[1]));
  after.messages[0].content=before.messages[0].content;
  assert.deepEqual(after,before);
  const [rejected,dir] = send("--assess-decision",prompt(item).split("\nRecord 2:")[0]);
  assert.match(rejected.stderr,/exactly two records/);
  assert.ok(!fs.existsSync(join(dir,"sent.json")));
});
