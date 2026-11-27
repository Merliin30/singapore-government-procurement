import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { isDeepStrictEqual } from "node:util";
import { createHash } from "node:crypto";
import spec from "./openapi.json" with { type: "json" };

const [path, operation] = Object.entries(spec.paths)[0];
const url = spec.servers[0].url + path;
const terms = operation.get["x-payment-terms"];
const result = value => ({ content: [{ type: "text", text: JSON.stringify(value) }] });
const fail = text => ({ isError: true, content: [{ type: "text", text }] });
const decode = value => JSON.parse(Buffer.from(value, "base64").toString("utf8"));
const request = headers => fetch(url, {headers, redirect: "error", signal: AbortSignal.timeout(55000)});
const server = new McpServer({ name: "singapore-procurement", version: "0.1.0" });

server.registerTool("describe_report", {
  description: "Find historical recurring suppliers in Singapore government contracts. Includes provenance, a preview row and exact testnet terms.",
  annotations: {readOnlyHint: true}
}, async () => result({description: spec.info.description, ...operation.get, url}));

server.registerTool("request_quote", {
  description: "Get the current x402 payment request for the report. Requires no wallet."
}, async () => {
  const response = await request({});
  if (response.status !== 402) return fail("Seller unavailable. No authorization requested.");
  const quote = decode(response.headers.get("payment-required"));
  if (quote.x402Version !== 2 || quote.resource?.url !== url || !isDeepStrictEqual(quote.accepts, [terms])) {
    return fail("Offer differs from published terms.");
  }
  return result(quote);
});

server.registerTool("redeem_report", {
  description: "Redeem your own x402 payment-signature from request_quote. This sends an authorization for 0.01 test USDC on Base Sepolia. For a retry reuse the same authorization.",
  inputSchema: { payment_signature: z.string().min(16).max(8192).regex(/^[A-Za-z0-9+/]+=*$/) },
  annotations: {readOnlyHint: false, destructiveHint: false, idempotentHint: true}
}, async ({payment_signature}) => {
  const proof = decode(payment_signature);
  if (proof.x402Version !== 2 || proof.resource?.url !== url || !isDeepStrictEqual(proof.accepted, terms)) {
    return fail("Authorization does not match this offer.");
  }
  const response = await request({"payment-signature": payment_signature});
  if (response.status !== 200) return fail("Delivery unavailable. Reconcile this authorization before signing again.");
  const receipt = decode(response.headers.get("payment-response"));
  const bytes = Buffer.from(await response.arrayBuffer());
  const report = JSON.parse(bytes.toString("utf8"));
  if (!receipt.success || receipt.network !== terms.network || !/^0x[0-9a-f]{64}$/i.test(receipt.transaction) ||
      typeof receipt.payer !== "string" || receipt.payer.toLowerCase() !== proof.payload?.authorization?.from?.toLowerCase() ||
      report.network !== terms.network || report.suppliers?.length !== 10) return fail("Unverified receipt or delivery.");
  return result({receipt, sha256: createHash("sha256").update(bytes).digest("hex"), report});
});

await server.connect(new StdioServerTransport());
