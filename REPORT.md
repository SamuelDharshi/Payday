# Build report

Mainnet transactions sent so far: **none**. Celo Sepolia run on 1 Dec 2026, recorded below.

## Celo Sepolia proof
Router `0x704a3867b08c02215b75217e1e52b5ef06816e67` ([source verified, exact match](https://repo.sourcify.dev/11142220/0x704a3867B08c02215b75217E1e52B5EF06816e67)). Test token `0x7d57677b8d6315e27dd524750c0deb6f01f0e65d`. Full data: `deployments/altana-testnet.json`.

| Step | Outcome | Link | Tag codes in mined tx |
|---|---|---|---|
| deploy PayoutRouter.json at 0x704a3867b08c02215b75217e1e52b5ef06816e67 | ok | [tx](https://sepolia.celoscan.io/tx/0x3242aadfd26866c64b2251bf151cf12b91c95c8d5ac9b6f3cb467fdda6483635) | payday_testnet |
| deploy TestToken.json at 0x7d57677b8d6315e27dd524750c0deb6f01f0e65d | ok | [tx](https://sepolia.celoscan.io/tx/0x79f977d4da0033d0c7b52d3857fdb0f2477f648ad5929272aee1e737bce9b4ae) | payday_testnet |
| mint test token to wallet | ok | [tx](https://sepolia.celoscan.io/tx/0x9981644f16b3ca7bb3d15184f2bc69f6030d573866514451f7fe7b3beaa8bd0b) | payday_testnet |
| owner sets recipient, router cap 100 per 30 days, allowance 500 | ok | [tx](https://sepolia.celoscan.io/tx/0x1df350174896bf6c449df5e44efa95d48377a6de258f2690f9a5e952f12ef1db) | altana, payday_testnet |
| grant session key | ok | [tx](https://sepolia.celoscan.io/tx/0xb822aa6dbf37eb171288589f1df0ee6f397d6222084d835b8d6583d4523739f8) | **none** |
| session payout of 10 | ok | [tx](https://sepolia.celoscan.io/tx/0xfaf90b59c61e2b3601cc76ea38de3cea20ef48f5494a80465460d9dc6d52df7c) | altana, payday_testnet |
| session: over router cap (150, 90 left) | refused | no tx | n/a (not mined) |
| session: unlisted recipient | refused | no tx | n/a (not mined) |
| session: add a recipient | refused | no tx | n/a (not mined) |
| session: raise the router cap | refused | no tx | n/a (not mined) |
| session: direct token transfer | refused | no tx | n/a (not mined) |
| control: session payout of 1 after the refusals | ok | [tx](https://sepolia.celoscan.io/tx/0x3a9f0e95201192c6c52cfb59e9693b598ee98ff8734fcabde52c95080fde19c1) | altana, payday_testnet |
| mined revert (RecipientNotAllowed), sent by owner key: payout to unlisted recipient | reverted | [tx](https://sepolia.celoscan.io/tx/0xc62273c5d15b8e84f409587c36a73cda6a582a644088e9db96d13926f65e2e24) | payday_testnet |
| mined revert (CapExceeded), sent by owner key: payout over the period cap | reverted | [tx](https://sepolia.celoscan.io/tx/0x435d35ef6ab39c77b7487d8d22f4de1a658b28bdcc221c373e314a2dc2990f10) | payday_testnet |
| revoke session | ok | [tx](https://sepolia.celoscan.io/tx/0xf23d4077e3efa570404197b097d9677258ee118713f2e82f0e40385dd13fb7a5) | **none** |
| session: payout after revoke | refused | no tx | n/a (not mined) |
| grant probe session (Altana cap 5) | ok | [tx](https://sepolia.celoscan.io/tx/0xa2851fd773b1da571c1f65a040e036b43ed4d97da883b2ec5808ce2e3a711e03) | **none** |
| probe: 10 pulled by the router under an Altana cap of 5 | refused: ExceededSpendLimit | no tx | n/a (not mined) |
| revoke probe session | ok | [tx](https://sepolia.celoscan.io/tx/0x542f4711da7d43b02a659e8782e485a8fa3870097329376d6ccf87c8b266e0fc) | **none** |
| fund owner wallet: 1.5 CELO from operator | ok | [tx](https://sepolia.celoscan.io/tx/0x0131c95a626255659e43f23aab6ed222f9c9c43f2de62baa58d7d1bd1ac6a71e) | payday_testnet |
| ERC-8004 register, agent 1222 | ok | [tx](https://sepolia.celoscan.io/tx/0xde5891d90ed08d7ea7f79ce3dea3bc58355b18ffb5b4cb53e33b13c1edd76140) | payday_testnet |
| ERC-8004 setAgentURI | ok | [tx](https://sepolia.celoscan.io/tx/0xda9c2f9dcf3cec1c3c870ec0369b3ce85acd8ba1a8dccdb31b0307b6f6da2452) | payday_testnet |

Relay refusals decode as `CapExceeded`, `RecipientNotAllowed`, `UnauthorizedCall` (three), unknown key after revoke, and `ExceededSpendLimit` (probe).

## Phase 0 — Recon and environment check — PARTIAL
Built: `docs/INTEGRATION_NOTES.md` for Altana, attribution, Textile, tokens, ERC-8004, x402 and Self.
Blockers: no database URL, LLM key or attribution tag.

## Phase 1 — Scaffold — DONE locally, not committed
Built: pnpm monorepo, config keyed by `NETWORK`, viem clients, Prisma schema, web and worker skeletons, CI, `.env.example`, secret scan.
Tests: lint, typecheck, web build and secret scan pass; `pnpm test` 10/10.
Blockers: git user name and email are not set; no repo URL. CI has not run.

## Phase 2 — Identity and attribution — DONE on Sepolia
Built: tagged transaction senders with unit tests, ERC-8004 registration (agent 1222 from the entry wallet), `/.well-known/agent-registration.json` route.
Open: the route is not deployed, so the registration lists no https endpoint. Self skipped (`SELF_AGENT_ID` empty). Mainnet registration waits for `GO MAINNET`.

## Phase 3 — Textile FX — PARTIAL
Built: indicative preview client and `pnpm quote`. Live on 30 Nov: about 1,446.7 cNGN per USD₮ at 5 and 150 USD₮.
Blockers: firm RFQ and swap not written. Needs the attribution tag and funded mainnet wallets.

## Phase 4 — Payday Wallet and session key — PARTIAL
Built and run on Sepolia: `PayoutRouter` (`pnpm test:contracts` 14/14, source verified), session grant, payouts, refusals, mined reverts, revoke, cap probe.
Open: Altana SDK 1.2.0 does not tag grant or revoke transactions. Session key encryption and storage not written.

## Phases 5–12 — NOT STARTED
