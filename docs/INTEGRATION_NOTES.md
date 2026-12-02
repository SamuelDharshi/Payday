# Integration notes (checked 30 Nov 2026)

"Verified" means checked against a live endpoint, a chain or the published package.
"Documented" means read in the docs and not yet exercised.

## Altana (`@altananetwork/sdk` 1.2.0)
Sources: https://docs.altana.network (`/concepts/networks`, `/concepts/sessions`, `/sdk/grant-session`, `/sdk/attribution`), package types.

- Celo (42220) and Celo Sepolia (11142220) are supported. Testnet relay: `https://testnet-relay.altana.network`. Verified: the relay lists fee currencies, including CELO and USD₮ `0xd077A400968890Eacc75cdc901F0356c943e4fDb`.
- No API key or project ID is needed by the SDK.
- A session permission is `{ calls: [{ to?, signature? }], spend: [{ token?, limit, period }] }`. There is **no argument-level restriction**, hence `PayoutRouter`.
- Omitting `calls` means unrestricted. Always set it.
- Spend periods are fixed UTC periods, not rolling. Relay fees count against the session's spend cap.
- With a private-key owner, the wallet address equals the owner's address (EIP-7702).
- `createClient({ appCode })` tags calls `altana,<code>`. Do not pre-tag calldata.
- `agentIdentity` is on by default and registers an ERC-8004 identity for new wallets. We pass `false`.
- A call the relay refuses in simulation fails **without a mined transaction**.

## Attribution (`@celo/attribution-tags` 0.7.0)
Source: https://github.com/celo-org/attribution-tags

- `toDataSuffix(code)` builds the ERC-8021 suffix.
- `verifyTx` decodes tags inside relayed Orchestrator intents. It lists Celo mainnet `0xAF140d0416A994Aebb3fA6212B16CE6700f09751` and Celo Sepolia `0xcb5CEf3C54aa90e9A7ad602A258D3d360cC862B9`.
- Verified on Sepolia (1 Dec): Altana-relayed owner calls and session payouts decode as `altana, payday_testnet`.
- Verified: `grantSession` and `revokeSession` transactions carry **no** tag. The SDK client passes attribution to `execute` only.

## Textile FX
Source: https://fx-docs.textilecredit.com (`/testnet.html`, `/api/v2/`, `/api/v2/rfq.html`, `/api/v2/authentication.html`)

- Base URL `https://api.textilecredit.com/v2`. No Celo testnet.
- Verified: `POST /rfq/preview` with `{chainId, sellToken, buyToken, sellAmount}` returns `{data:{status, sellAmount, buyAmount, feeAmount, takerPays, availableSellAmount}}`.
  On 30 Nov it quoted about 1,446.7 cNGN per USD₮ at both 5 and 150 USD₮, with about 9,000 USD₮ of depth. Previews reserve nothing.
- Documented: `POST /rfq/request` (needs `taker`, plus an EIP-712 `takerProof` without an API key), approve `takerPays` to `quote.reactor`, send `transactions.swap`, then `POST /rfq/{id}/submit`. Quote TTL about 60 s. Smart-account takers via ERC-1271. Output goes to the taker only.
- To do before writing the swap code: read the exact `takerProof` typed data.

## Tokens (verified onchain, mainnet)
| Token | Address | Decimals |
|---|---|---|
| USD₮ | `0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e` | 6 |
| cNGN | `0xF6829D7393dAe24509eb1E52eE8e572e2E271a4f` | 6 |
| wARS | `0x0DC4F92879B7670e5f4e4e6e3c801D229129D90D` | 18 |

cNGN has 6 decimals, not the 18 of Ripio's wFIAT tokens. Textile reactor `0xa9AA0a64769cBed4d3B1Ceb4Df01CdE915C235b3` has code on mainnet.

## ERC-8004
Sources: https://docs.celo.org/build-on-celo/build-with-ai/8004, https://eips.ethereum.org/EIPS/eip-8004

- Identity Registry: mainnet `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`, Celo Sepolia `0x8004A818BFB912233c491871b3d84c89A494BD9e` (verified: the Sepolia address has code).
- `register(string agentURI)`, `setAgentURI(uint256, string)`, `event Registered(uint256 indexed agentId, string agentURI, address indexed owner)`. Read the id from the event.
- File `type`: `https://eips.ethereum.org/EIPS/eip-8004#registration-v1`, with `services`, `registrations[{agentId, agentRegistry: "eip155:<chain>:<registry>"}]`. It may be a base64 `data:` URI.
- `/.well-known/agent-registration.json` is an optional domain check.

## x402 (optional track)
Source: https://docs.celo.org/build-on-celo/build-with-ai/x402

- Facilitators `https://api.x402.celo.org`, `https://api.x402.sepolia.celo.org`. Only `/settle` needs `X-API-Key`.
- Celo Sepolia supports USDC only. Packages `@x402/express` (or `@x402/hono`), `@x402/core`, `@x402/evm`. Use an explicit `price` object, not `"$0.01"`.

## Self Agent ID (optional track)
Source: https://docs.celo.org/build-on-celo/build-with-ai/self-agent-id

- `@selfxyz/agent-sdk`, `SelfAgentVerifier`; headers `x-self-agent-address`, `-signature`, `-timestamp`.
- Celo Sepolia accepts mock documents; mainnet needs a real ID.

## Not read yet
Uniswap pool addresses, Ripio ramps.
