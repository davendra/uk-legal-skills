// Opt-in integration checks. Public identifiers only. No summarisation or client input.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const act = {type:"ukpga", year:2006, number:46};
const provision = {...act, section:"283"};
const si = {type:"uksi", year:2015, number:1833};
const regulation = {...si, kind:"regulation", section:"2"};
const suites = {
  "uk-legislation": [
    ["search_legislation", {title:"Companies Act", type:"ukpga", year:2006},
      [/Companies Act 2006/, /ukpga\/2006\/46/], /\*\*Year:\*\* (?!2006)\d{4}/],
    ["search_legislation", {title:"Companies Act", year:2006},
      [/Companies Act 2006/, /ukpga\/2006\/46/], /\*\*Year:\*\* (?!2006)\d{4}/],
    ["lookup_section", provision, [/Special resolutions/i, /75%/, /eligible members/i, /section\/283/]],
    ["check_in_force", provision, [/section 283/i, /commencement/i, /section\/283/]],
    ["lookup_statute", si, [/Transparency in Supply Chains/i, /36 million/, /2015\/1833/]],
    ["lookup_section", regulation, [/regulation 2/i, /36 million/, /regulation\/2/]],
    ["check_in_force", regulation, [/regulation 2/i, /commencement/i]],
    ["get_extent", si, [/Territorial Extent/i, /2015\/1833/]],
    ["check_amendments", act, [/Affected provision/, /Next page: https:/, /Applied to the text:/]],
  ],
  "caselaw": [
    ["search_caselaw", {query:"Sequana",court:"uksc",limit:2}, [/URI:\*\* uksc\/\d{4}\/\d+/]],
  ],
};
let passed = 0;
let total = 0;
for (const [server, tests] of Object.entries(suites)) {
  const dir = resolve("mcp-servers", server);
  const require = createRequire(resolve(dir, "package.json"));
  const {Client} = require("@modelcontextprotocol/sdk/client/index.js");
  const {StdioClientTransport} = require("@modelcontextprotocol/sdk/client/stdio.js");
  const client = new Client({name:"research-smoke-test",version:"1"});
  try {
    await client.connect(new StdioClientTransport({
      command:process.execPath, args:[resolve(dir, "dist/index.js")],
      env:{ANTHROPIC_API_KEY:""},
    }));
    for (const [name, args, expected, forbidden] of tests) {
      total++;
      try {
        const result = await client.callTool({name,arguments:args});
        const text = result.content[0]?.text ?? "";
        if (result.isError) throw Error(text.slice(0,180));
        for (const pattern of expected) assert.ok(pattern.test(text), "Missing " + pattern);
        if (forbidden) assert.ok(!forbidden.test(text), "Unexpected " + forbidden);
        if (text.includes("/made\n")) assert.match(text,/Original text only/);
        console.log("PASS",name,args);
        passed++;
      } catch (error) {
        console.error("FAIL",name,args,error.message.slice(0,200));
      }
    }
  } finally {
    await client.close();
  }
}
console.log(`${passed}/${total} live checks passed`);
if (passed !== total) process.exitCode = 1;
