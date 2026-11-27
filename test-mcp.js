import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const client = new Client({name: "catalog-acceptance", version: "1.0.0"});
await client.connect(new StdioClientTransport({command: process.execPath, args:["dist/server.mjs"]}));
try {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ["describe_report","redeem_report","request_quote"]);
  const response = await client.callTool({name:"describe_report",arguments:{}});
  const product = JSON.parse(response.content[0].text);
  assert.equal(product["x-preview-row"].contracts,198);
  assert.equal(product["x-payment-terms"].amount,"10000");
  console.log("MCP initialize, tool discovery and report preview passed.");
} finally { await client.close(); }
