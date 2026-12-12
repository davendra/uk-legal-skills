import { test } from "node:test";
import assert from "node:assert/strict";
import { provisionStatus } from "./legislation-utils.js";

test("only explicit, consistent commencement evidence is reported as in force", () => {
  const status = (s:string, start="", end="") => provisionStatus(s,start,end,"2026-12-12");
  assert.equal(status("in force","2026-12-11"), "current");
  assert.equal(status("in force","2027-01-01"), "future");
  assert.equal(status("prospective"), "prospective");
  assert.equal(status("repealed"), "repealed");
  assert.equal(status("in force","","2026-12-11"), "unknown");
  assert.equal(status("in force","2026-02-31"), "unknown");
  assert.equal(status("","2020-01-01"), "unknown");
  assert.equal(status("true"), "unknown");
  assert.equal(status("not in force"), "unknown");
});
