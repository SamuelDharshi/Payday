# Payday

An agent that pays a team's contributors in local stablecoin, starting with USD₮ → cNGN, from a wallet whose limits are enforced onchain.

**Status:** session key limits, refusals and ERC-8004 registration run on Celo Sepolia. No FX swap and no mainnet transaction yet. See [REPORT.md](REPORT.md).

## Run it
Needs Node 22.13+, pnpm 10 and Foundry.

```sh
pnpm install
pnpm wallets:testnet   # writes .env with testnet-only keys, if none exists
pnpm balances          # fund AGENT_OPERATOR and OWNER from the Celo Sepolia faucet
pnpm test && pnpm test:contracts
pnpm e2e:altana        # session key, caps, allowlist and revoke on Celo Sepolia
pnpm register:agent    # ERC-8004 on Celo Sepolia (fund ENTRY_WALLET)
pnpm quote 5 150       # live indicative cNGN quote (mainnet, read-only)
```

## Layout
- `packages/core` config, clients, tagged transaction builder, Altana policy, Textile client
- `packages/db` Prisma schema
- `contracts` `PayoutRouter` and its tests
- `apps/web`, `apps/worker` skeletons
- [docs/INTEGRATION_NOTES.md](docs/INTEGRATION_NOTES.md), [DECISIONS.md](DECISIONS.md)

## How limits work
The agent's session key may call only `PayoutRouter.payout` and, on mainnet, the Textile reactor, within spend caps. The router enforces its own recipient allowlist and per-period cap, which only the owner can change. Limits of this design are listed in [DECISIONS.md](DECISIONS.md).
