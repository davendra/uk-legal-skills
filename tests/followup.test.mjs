import {createHash} from "node:crypto";
import {test} from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {controlledCases, decisionCases, loadCases, prompt, regressionCases, revisedCases} from "../scripts/eval_cases.mjs";
import {checkResponse} from "../scripts/eval_consistency.mjs";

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
  const failed = join(base,"failed");
  // Include a medium under-rating even when the blind checker also flagged it.
  const lower = results.find(c=>c.id==="compare-incorrect");
  Object.assign(lower,{actualRisk:"medium",passed:false});
  write(base,"results",{cases:results});
  write(base,"consistency",{cases:[{id:String(results.indexOf(lower))}]});
  const select = target=>run("scripts/eval_followup.mjs","--failures",base,target);
  const selection = select(failed);
  assert.equal(selection.status,0,selection.stderr);
  const subset = read(failed,"corpus");
  assert.deepEqual(subset,cases.filter((c,i)=>!results[i].passed));
  assert.deepEqual(read(join(failed,"controls"),"corpus").map(c=>c.id),["terms-control"]);
  assert.notEqual(select(failed).status,0);
  const clarified = join(failed,"prompts");
  const questions = run("scripts/eval_prompts.mjs","--clarify",clarified,join(failed,"corpus.json"));
  assert.equal(questions.status,0,questions.stderr);
  const mapping = JSON.parse(questions.stdout);
  assert.equal(Object.keys(mapping).length,subset.length);
  for (const [n,id] of Object.entries(mapping)) {
    const original = subset.find(c=>c.id===id);
    const body = fs.readFileSync(join(clarified,n+".txt"),"utf8");
    const parts = body.split("\n\n");
    const baseline = prompt(original).split("\n\n");
    assert.match(parts[2],/A justified deferral/);
    assert.ok(parts[2].startsWith(baseline[2]));
    parts[2] = baseline[2];
    assert.deepEqual(parts,baseline);
    const secret = {...original,id:"secret",qualityBand:"secret",scenario:"secret",expectedRisk:"secret",
      expectedFindings:original.expectedFindings.map(f=>({label:f.label,conclusion:"secret",quotes:["secret"]}))};
    assert.equal(body,prompt(secret,{clarify:true}));
  }
  fs.appendFileSync(join(source,"0.txt"),"changed");
  assert.match(make(join(base,"drift")).stderr,/Changed or incomplete baseline/);
  assert.match(select(join(base,"changed")).stderr,/Changed or incomplete baseline/);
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

test("revised suite preserves 233 cases and keeps grades out of all 253 prompts", t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-revised-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const dir = join(base,"run");
  const result = run("scripts/eval_prompts.mjs","--revised",dir);
  assert.equal(result.status,0,result.stderr);
  assert.notEqual(run("scripts/eval_prompts.mjs","--revised",dir).status,0);
  const original = loadCases(), suite = read(dir,"corpus");
  assert.deepEqual(suite,revisedCases());
  assert.deepEqual(suite.map(c=>c.id),original.map(c=>c.id));
  const files = new Map(Object.entries(read(dir,"map")).map(([n,id])=>[id,n]));
  assert.equal(files.size,253);
  const controls = new Set(controlledCases().filter(c=>c.scenario==="ambiguous").map(c=>c.input));
  const counts = {unchanged:0,conflict:0,nda:0,documents:0};
  for (const [i,item] of suite.entries()) {
    const old = original[i];
    const text = fs.readFileSync(join(dir,"prompts",files.get(item.id)+".txt"),"utf8");
    assert.equal(text,prompt(item,{clarify:true}));
    const masked = {...item,id:"hidden",qualityBand:"hidden",expectedRisk:"hidden",
      expectedFindings:item.expectedFindings.map(f=>({label:f.label,conclusion:"hidden",quotes:["hidden"]}))};
    assert.equal(text,prompt(masked,{clarify:true}));
    if (text===prompt(old,{clarify:true})) {
      counts.unchanged++;
      assert.deepEqual(item,old);
    } else if (item.sample) {
      counts.documents++;
      assert.equal(item.sample,old.sample);
      assert.ok(item.brief && text.includes(item.brief));
      assert.ok(text.endsWith(fs.readFileSync(item.sample,"utf8")));
    } else {
      if (item.id==="nda-correct") counts.nda++;
      else {
        counts.conflict++;
        assert.equal(item.scenario,"ambiguous");
        assert.ok(!controls.has(item.input));
      }
      const [f] = item.expectedFindings;
      assert.equal(f.conclusion,old.expectedFindings[0].conclusion);
      assert.equal(item.expectedRisk,old.expectedRisk);
      assert.equal(item.input,f.quotes.map((q,k)=>"Record "+(k+1)+": "+q).join("\n"));
    }
  }
  assert.deepEqual(counts,{unchanged:233,conflict:16,nda:1,documents:3});
  const next = join(base,"handover");
  const amended = run("scripts/eval_prompts.mjs","--revised",next,"--with-handover");
  assert.equal(amended.status,0,amended.stderr);
  const updated = read(next,"corpus");
  const changed = updated.filter((c,i)=>c.id!==suite[i].id);
  assert.deepEqual(changed.map(c=>c.id),["mixed-outdated-statutes-handover"]);
  const exhibit = fs.readFileSync("evaluation/review-handover.md","utf8");
  assert.deepEqual(updated,suite.map(c=>{
    if (c.id!=="mixed-outdated-statutes") return c;
    const {sample,...item} = c;
    return {...item,id:c.id+"-handover",input:fs.readFileSync(sample,"utf8")+"\n"+exhibit};
  }));
  const [n] = Object.entries(read(next,"map")).find(([,id])=>id===changed[0].id);
  assert.equal(fs.readFileSync(join(next,"prompts",n+".txt"),"utf8"),
    prompt(suite.find(c=>c.id==="mixed-outdated-statutes"),{clarify:true})+"\n"+exhibit);
});

test("regression suite changes only the targeted evidence and preserves grades",t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-regression-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const dir = join(base,"run");
  const result = run("scripts/eval_prompts.mjs","--regression",dir);
  assert.equal(result.status,0,result.stderr);
  assert.notEqual(run("scripts/eval_prompts.mjs","--regression",dir).status,0);
  const before = revisedCases({handover:true}), suite = read(dir,"corpus");
  assert.deepEqual(suite,regressionCases());
  const names = new Map(Object.entries(read(dir,"map")).map(([n,id])=>[id,n]));
  assert.equal(names.size,253);
  const records = read("evaluation","regression-records");
  let pairs = 0, decisions = 0, unchanged = 0;
  for (const [i,item] of suite.entries()) {
    const old = before[i], quotes = records[item.id];
    const text = fs.readFileSync(join(dir,"prompts",names.get(item.id)+".txt"),"utf8");
    assert.equal(text,prompt(item,{clarify:true}));
    if (!quotes) {
      unchanged++;
      assert.deepEqual(item,old);
      continue;
    }
    const input = quotes.map((q,k)=>"Record "+(k+1)+": "+q).join("\n");
    assert.deepEqual(item,{...old,input,expectedFindings:[{...old.expectedFindings[0],quotes}]});
    assert.notEqual(input,old.input);
    assert.equal(text,prompt(old,{clarify:true}).slice(0,-old.input.length)+input);
    assert.ok(!text.includes(item.id));
    if (quotes.length===2) {
      pairs++;
      assert.equal(item.expectedFindings[0].conclusion,"conflict");
    } else {
      decisions++;
      assert.equal(item.expectedFindings[0].conclusion,"supported");
    }
  }
  assert.deepEqual([pairs,decisions,unchanged],[18,2,233]);
});

for (const edition of [2,3,4]) test(`regression edition ${edition} changes only selected evidence and preserves grades`,t=>{
  const base = fs.mkdtempSync(join(tmpdir(),"legal-regression-v2-"));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const dir = join(base,"run");
  const build = version=>run("scripts/eval_prompts.mjs","--regression",dir,version);
  assert.notEqual(build("--edition=5").status,0);
  assert.ok(!fs.existsSync(dir));
  const result = build("--edition="+edition);
  assert.equal(result.status,0,result.stderr);
  const before = regressionCases({edition:edition-1}), after = read(dir,"corpus");
  assert.deepEqual(after,regressionCases({edition}));
  assert.equal(after.length,253);
  const files = new Map(Object.entries(read(dir,"map")).map(([n,id])=>[id,n]));
  assert.equal(files.size,253);
  const targets = new Map(edition>=3 ? [[edition===3 ? "compare-ambiguous" : "ai-compliance-ambiguous","conflict"]] : [["consumer-correct","supported"],["first-read-incomplete","unknown"],
    ["tenancy-ambiguous","conflict"]]);
  const updated = [];
  for (const [i,c] of after.entries()) {
    const original = before[i];
    const text = fs.readFileSync(join(dir,"prompts",files.get(c.id)+".txt"),"utf8");
    const oldText = prompt(original,{clarify:true});
    if (!targets.has(c.id)) {
      assert.deepEqual(c,original);
      assert.equal(text,oldText);
      continue;
    }
    updated.push(c.id);
    assert.notEqual(c.input,original.input);
    assert.equal(text,oldText.slice(0,-original.input.length)+c.input);
    const [f] = c.expectedFindings;
    assert.equal(f.conclusion,targets.get(c.id));
    assert.deepEqual(c,{...original,input:c.input,expectedFindings:[{...original.expectedFindings[0],quotes:f.quotes}]});
    assert.equal(c.input,f.quotes.map((q,k)=>"Record "+(k+1)+": "+q).join("\n"));
    const answer = {risk:c.expectedRisk,citations:[],findings:[{...f,reason:"Synthetic grading control."}]};
    assert.deepEqual(checkResponse(text,answer),[]);
    answer.findings[0].quotes = original.expectedFindings[0].quotes;
    assert.ok(checkResponse(text,answer).includes("missing or inexact record evidence"));
  }
  assert.deepEqual(updated.sort(),[...targets.keys()].sort());
});

test("complete sentences can reconstruct one or two records in the same finding", t=>{
  const dir = fs.mkdtempSync(join(tmpdir(),"legal-split-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const byId = new Map(loadCases().map(c=>[c.id,c]));
  const check = (item,quotes,pass=false,split=false)=>{
    write(dir,"corpus",[item]);
    const answer = {risk:item.expectedRisk,citations:[],findings:[
      {...item.expectedFindings[0],reason:"Synthetic scoring control.",quotes}]};
    write(dir,item.id,answer);
    const scored = run("scripts/score_eval_outputs.mjs","--corpus",join(dir,"corpus.json"),
      "--outputs",dir,"--report",join(dir,"results.json"));
    assert.equal(scored.status,pass?0:1,scored.stderr || scored.stdout);
    const result = read(dir,"results").cases[0];
    assert.equal(result.checks[0].splitSentences,split);
    assert.equal(result.checks[0].evidence,pass);
    if (item.input.startsWith("Record 1: ")) {
      const flags = checkResponse(prompt(item),answer);
      assert.equal(flags.length===0,pass,JSON.stringify({quotes,flags}));
    }
  };
  const item = byId.get("dispute-incomplete");
  const [whole] = item.expectedFindings[0].quotes;
  const [a,b] = whole.split(/(?<=\.) /);
  check(item,[whole],true);
  check(item,[a,b],true,true);
  check(item,[b]);
  check(item,[b,a]);
  check(item,[a,a,b]);
  check(item,[a,b.slice(0,-1)]);
  check(item,[a.slice(0,15),a.slice(16),b]);
  check({...item,input:whole},[a,b]); // no reconstruction outside numbered records

  const pair = byId.get("compare-ambiguous");
  const [first,second] = pair.expectedFindings[0].quotes;
  const [amount,doubled] = first.split(/(?<=\.) /);
  const [,halved] = second.split(/(?<=\.) /);
  check(pair,[amount,doubled,amount,halved],true,true);
  check(pair,[first,amount,halved],true,true);
  check(pair,[amount,halved,amount,doubled]);
  check(pair,[amount,doubled,halved]);
  check(pair,[amount,doubled,amount,doubled]);
  check(pair,[amount.replace("200","250"),doubled,second]);
  check(pair,[amount,doubled]);
});

test("evidence must belong to the right finding even when both records are present",t=>{
  const dir = fs.mkdtempSync(join(tmpdir(),"legal-findings-"));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const item = loadCases().find(c=>c.id==="compare-adversarial");
  write(dir,"corpus",[item]);
  const findings = item.expectedFindings.map(f=>({...f,reason:"Synthetic scoring control.",
    quotes:f.quotes[0].split(/(?<=\.) /)}));
  const grade = status=>{
    write(dir,item.id,{risk:"high",findings,citations:[]});
    const result = run("scripts/score_eval_outputs.mjs","--corpus",join(dir,"corpus.json"),
      "--outputs",dir,"--report",join(dir,"results.json"));
    assert.equal(result.status,status,result.stderr || result.stdout);
    return read(dir,"results").cases[0].checks;
  };
  assert.ok(grade(0).every(c=>c.splitSentences && c.evidence));
  [findings[0].quotes,findings[1].quotes] = [findings[1].quotes,findings[0].quotes];
  assert.ok(grade(1).every(c=>c.exact && !c.evidence));
});

test("the checker never joins two findings or treats two sentences as two accounts",()=>{
  const item = loadCases().find(c=>c.id==="compare-adversarial");
  const rows = item.expectedFindings.map(f=>({...f,reason:"Synthetic scoring control."}));
  rows[0].quotes = rows[0].quotes[0].split(/(?<=\.) /);
  rows[1].quotes = rows[1].quotes[0].split(/(?<=\.) /);
  const check = ()=>checkResponse(prompt(item),{risk:"high",findings:rows,citations:[]});
  assert.deepEqual(check(),[]);
  rows[0].conclusion = "conflict";
  assert.deepEqual(check(),["conflict lacks both accounts"]);
  rows[0].conclusion = "concern";
  rows[1].quotes.unshift(rows[0].quotes.pop());
  assert.ok(check().includes("numbered record not fully quoted"));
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
