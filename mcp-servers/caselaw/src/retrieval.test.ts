import test from "node:test";
import assert from "node:assert/strict";
import {parseAtomEntries, parseJudgment, sectionCandidates} from "./caselaw-utils.js";

test("unavailable case searches cannot masquerade as no relevant authority", async () => {
  assert.throws(() => parseAtomEntries({html:"service unavailable"}), /Atom feed/);
  const search = async (query: string) => {
    if (query === "bad") throw Error("unavailable");
    return [{name:"Synthetic",uri:"uksc/2024/1",date:"",court:"",neutralCitation:""}];
  };
  await assert.rejects(sectionCandidates(["bad"], search), /searches failed/);
  const partial = await sectionCandidates(["ok", "bad", "ok"], search);
  assert.equal(partial.failed,1);
  assert.equal(partial.matches.length,1);
  assert.deepEqual(await sectionCandidates(["ok"], async () => []), {failed:0,matches:[]});
});

test("a short extract cannot be mistaken for a complete judgment", () => {
  const parsed = parseJudgment({judgment:{
    header:{p:"Document title and full header"},
    meta:{identification:{FRBRWork:{FRBRalias:{"@_value":"Synthetic title"}}}},
    judgmentBody:{p:"x".repeat(5001)}}});
  assert.equal(parsed.title,"Synthetic title");
  assert.equal(parsed.court,"");
  assert.equal(parsed.truncated,true);
  assert.equal(parseJudgment({judgment:{judgmentBody:"short"}}).truncated,false);
});
