# Singapore government procurement

Which suppliers repeatedly win Singapore government contracts? This historical GeBIZ report gives ten suppliers ranked by active calendar years and then by distinct tender numbers. It covers April 2021 through March 2026 and requires awards in at least three calendar years. The supplier market identifies the procurement market. It does not establish supplier domicile.

For example, NCS PTE. LTD. appears on 198 distinct tender numbers across six calendar years in the snapshot. The report includes first and last award dates and the source snapshot fingerprint for each supplier.

[Product and preview](https://merliin30.github.io/singapore-government-procurement/) · [OpenAPI and output schema](openapi.json) · [Machine-readable product location](.well-known/x402.json) · [Original Ministry of Finance dataset](https://data.gov.sg/datasets/d_acde1106003906a75c3fa052592f2fcb/view) · [Singapore Open Data Licence](https://data.gov.sg/open-data-licence)

## Buy during an announced test window

Request the paid URL from OpenAPI. HTTP 402 returns the live x402 v2 offer. Verify Base Sepolia (84532), exact test USDC, the merchant and 10,000 base units against the published contract. Use your own funded test wallet and x402 client to sign once. Send the resulting PAYMENT-SIGNATURE to the same URL. HTTP 200 delivers the JSON report and PAYMENT-RESPONSE. Keep the original proof private for redelivery during the window. If settlement is ambiguous, reconcile the receipt and transfer before authorizing another payment. Availability is limited to operator-announced test windows. This pilot permits one settlement attempt per verified payer. Keep the same proof for redelivery after a successful settlement.

## MCP

Download the MCP bundle from [Releases](https://github.com/Merliin30/singapore-government-procurement/releases). It runs on the buyer's machine with Node.js. Use `describe_report` for a free preview and `request_quote` for the live offer. A wallet-capable agent signs that offer itself and calls `redeem_report` with the resulting authorization. Keep wallet keys in your wallet. Treat MCP tool inputs containing a signed authorization as private.

The source data follow the Singapore Open Data Licence. Historical awards do not represent open tenders or future opportunities.
