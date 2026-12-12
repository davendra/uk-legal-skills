import { test } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

test("summary schema omits credentials and missing configuration fails locally", async () => {
  const client = new Client({name:"summary-test", version:"1"});
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [fileURLToPath(new URL("./index.js", import.meta.url))],
    env: { ANTHROPIC_API_KEY: "" },
  });
  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    const tool = tools.find(t => t.name === "summarise_judgment");
    assert.ok(tool);
    assert.ok(!Object.hasOwn(tool.inputSchema.properties ?? {}, "apiKey"));
    const result = await client.callTool({name:tool.name, arguments:{uri:"uksc/2024/1"}});
    assert.equal(result.isError, true);
    assert.match(JSON.stringify(result.content), /lookup_judgment/);
  } finally {
    await client.close();
  }
});
