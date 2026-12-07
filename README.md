<p align="center">
  <img src="docs/images/logo.png" alt="Payday logo" width="120" />
</p>

<h1 align="center">Payday</h1>

<p align="center">
  <b>Pay your team in naira.</b><br/>
  An AI agent pays each contributor in local stablecoin (USD₮ → cNGN) from your wallet,<br/>
  inside spending limits that the chain enforces, not the agent.
</p>

<p align="center">
  <img src="docs/images/landing.png" alt="Payday landing page" width="900" />
</p>

> **Status:** Session-key limits, onchain refusals and ERC-8004 agent registration run on **Celo Sepolia**.
> The live USD₮ → cNGN price is read from Textile on Celo mainnet (read-only).
> The FX swap and mainnet payouts are **not live yet**. See [REPORT.md](REPORT.md) for the full proof log.

---

## Contents

1. [The idea](#the-idea)
2. [How it works, at a glance](#how-it-works-at-a-glance)
3. [Sequence diagram](#sequence-diagram)
4. [The flow, step by step](#the-flow-step-by-step)
5. [What stops a bad agent](#what-stops-a-bad-agent)
6. [The web app](#the-web-app)
7. [How to use it](#how-to-use-it)
8. [Run it locally](#run-it-locally)
9. [Project layout](#project-layout)
10. [Built on](#built-on)
11. [What is proven and what is not](#what-is-proven-and-what-is-not)

---

## The idea

Teams that pay contributors in Nigeria face the same three problems every month:

- **Currency.** The team holds dollars (USD₮). The contributor needs naira.
- **Effort.** Someone has to work out the rate, convert, and send each payment by hand.
- **Trust.** Handing an AI agent (or anyone) the keys to the treasury is a big risk.

Payday splits the job in two:

| Who | What they do | What they can never do |
|---|---|---|
| **Owner** (you) | Holds the money in a smart wallet. Sets who can be paid, how much per month, and for how long the agent is allowed to act. | — |
| **Agent** | Gets a quote, swaps USD₮ to cNGN, and pays each listed person. | Pay anyone not on the list, go over the cap, change the limits, or move funds after its key is revoked. |

The limits live **onchain**, in the Altana smart wallet's session-key policy and in Payday's own
`PayoutRouter` contract. Even if the agent is buggy or its key is stolen, the worst it can do is
pay the people you already listed, up to the amount you already allowed.

Every agent also has a public identity on the **ERC-8004** registry, so a team can look up who is
paying them before they trust it. Every transaction Payday sends carries an **ERC-8021 attribution
tag**, so its activity is countable onchain.

---

## How it works, at a glance

```
   ┌──────────────┐        grants limited          ┌──────────────────┐
   │    OWNER     │ ─────── session key ─────────▶ │      AGENT       │
   │  (you, via   │   "only PayoutRouter.payout,   │  (runs Payday,   │
   │   MetaMask)  │    max 100 / 30 days, 1 hour"  │  holds only the  │
   └──────┬───────┘                                │   session key)   │
          │ owns                                   └────────┬─────────┘
          ▼                                                 │ asks
   ┌──────────────┐                                         ▼
   │ ALTANA SMART │                                ┌──────────────────┐
   │    WALLET    │                                │   TEXTILE FX     │
   │  holds USD₮  │                                │ USD₮ → cNGN rate │
   └──────┬───────┘                                └────────┬─────────┘
          │ session key can call only                       │ quote
          ▼                                                 ▼
   ┌───────────────────────────────────────────────────────────────┐
   │                      PAYOUT ROUTER (onchain)                  │
   │   ✔ recipient on allowlist?   ✔ under monthly cap?            │
   │   ✔ token allowed?            ✘ otherwise: revert             │
   └──────────────────────────────┬────────────────────────────────┘
                                  │ cNGN
                                  ▼
                ┌──────────┐ ┌──────────┐ ┌──────────┐
                │ Ada  ₦   │ │ Tunde ₦  │ │ Chidi ₦  │   your team
                └──────────┘ └──────────┘ └──────────┘
```

---

## Sequence diagram

```mermaid
sequenceDiagram
    autonumber
    actor Owner
    participant Wallet as Altana smart wallet
    participant Agent as Payday agent
    participant Textile as Textile FX
    participant Router as PayoutRouter
    actor Team as Team member

    Owner->>Router: Set allowlist + monthly cap
    Owner->>Wallet: Grant session key (scoped, expiring)
    Agent->>Textile: Ask USD₮ → cNGN quote
    Textile-->>Agent: Rate + fee
    Agent->>Wallet: Pay request (signed with session key)
    Wallet->>Wallet: Check session policy
    Wallet->>Router: payout(token, to, amount)
    Router->>Router: Check allowlist + cap
    Router-->>Team: cNGN arrives
    Owner->>Wallet: Revoke session key (any time)
```

---

## The flow, step by step

### 1. Owner sets up (once)

```
  OWNER
    │
    ├─▶ 1. Create / connect Altana smart wallet, deposit USD₮
    │
    ├─▶ 2. On PayoutRouter:
    │        • add recipients   [ Ada, Tunde, Chidi ]
    │        • set cap          [ 100 USD₮ per 30 days ]
    │
    ├─▶ 3. Grant the agent a session key:
    │        • may call         PayoutRouter.payout  (and the Textile swap)
    │        • spend limit      per token
    │        • expires          after 1 hour (configurable)
    │
    └─▶ 4. Register the agent on ERC-8004  →  public agent ID (e.g. #1222)
```

### 2. Payday runs (every payout)

```
  ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐   ┌─────────┐
  │  QUOTE  │──▶│  CHECK  │──▶│  SWAP   │──▶│   PAY   │──▶│  RECORD │
  └─────────┘   └─────────┘   └─────────┘   └─────────┘   └─────────┘
   Textile       rate fresh?   USD₮ → cNGN   router        tx hash +
   indicative    fee sane?     at quoted     payout to     explorer link,
   price         under cap?    rate          each member   tagged ERC-8021
```

Money decisions are **deterministic code**, not model output: the agent never "decides" an amount
on its own. It only executes the payroll the owner set.

### 3. Owner stays in control

```
   time ──────────────────────────────────────────────────────────────▶

   grant key        pay 10 ✔     pay 150 ✘ (over cap)     revoke key
      │               │               │                       │
      ▼               ▼               ▼                       ▼
   ───●───────────────●───────────────●───────────────────────●────────
                                                              │
                                     any payout after this ✘ ─┘
```

---

## What stops a bad agent

These were all tried on Celo Sepolia with the real session key. Each one was refused.

```
  ATTEMPT BY THE AGENT                         RESULT
  ──────────────────────────────────────────   ─────────────────────────────
  pay 10 to a listed recipient               → ✔ PAID
  pay 150 (only 90 left this month)          → ✘ REFUSED  over the cap
  pay someone not on the list                → ✘ REFUSED  unlisted recipient
  add a new recipient to the list            → ✘ REFUSED  owner-only call
  raise the cap                              → ✘ REFUSED  owner-only call
  transfer the token directly, skip router   → ✘ REFUSED  not in session policy
  pay after the owner revoked the key        → ✘ REFUSED  key revoked
```

There are two independent locks:

```
   agent request
        │
        ▼
  ╔═════════════════════╗   no   ┌──────────┐
  ║ Lock 1: Altana      ║──────▶ │ REFUSED  │   wrong contract / function,
  ║ session-key policy  ║        └──────────┘   over spend limit, expired,
  ╚═════════╤═══════════╝                       or revoked
            │ yes
            ▼
  ╔═════════════════════╗   no   ┌──────────┐
  ║ Lock 2: Payday      ║──────▶ │ REVERTED │   recipient not listed,
  ║ PayoutRouter        ║        └──────────┘   over monthly cap
  ╚═════════╤═══════════╝
            │ yes
            ▼
        ✔ PAID
```

The router contract is verified on Sourcify:
[`0x704a3867b08c02215b75217e1e52b5ef06816e67`](https://celo-sepolia.blockscout.com/address/0x704a3867b08c02215b75217e1e52b5ef06816e67) (Celo Sepolia).

---

## The web app

| Page | What it shows |
|---|---|
| `/` | The product, a live proof window built from the real Sepolia run, the live USD₮ → cNGN rate, and the newest registered agents. |
| `/agents` | Every agent on the ERC-8004 registry, read straight from the chain. Filter to agents registered through Payday, or search by name / ID. |
| `/agents/register` | Four steps: **Wallet → Details → Sign → Done**. Gives your agent an onchain identity. |

Everything shown is real: transaction hashes, addresses and agents link to the block explorer, and
nothing on the page is mocked.

<p align="center">
  <img src="docs/images/proof.png" alt="Proof window: real session activity and limits" width="900" />
</p>
<p align="center"><i>The proof window: each payment, refusal and revert from the Celo Sepolia run.</i></p>

<p align="center">
  <img src="docs/images/features.png" alt="Limits, live rate and registry" width="900" />
</p>
<p align="center"><i>Monthly cap, live Textile rate, and the newest agents on the registry.</i></p>

<p align="center">
  <img src="docs/images/agents.png" alt="Agents marketplace" width="900" />
</p>
<p align="center"><i>The agents page, read from the ERC-8004 registry.</i></p>

---

## How to use it

### Look around (no wallet needed)

1. Open the app.
2. Scroll the landing page. In the proof window, click any transaction hash to open it on the explorer.
3. Open **Agents** to browse every registered agent. Use **Via Payday** to see only Payday agents.

### Register an agent (testnet)

1. **Install a wallet.** MetaMask or Rabby in a desktop browser. Use a fresh account for testing.
2. **Add Celo Sepolia** (MetaMask → Networks → Add a network manually):

   | Field | Value |
   |---|---|
   | Network name | Celo Sepolia |
   | RPC URL | `https://forno.celo-sepolia.celo-testnet.org` |
   | Chain ID | `11142220` |
   | Currency symbol | CELO |
   | Explorer | `https://celo-sepolia.blockscout.com` |

3. **Get test CELO** for gas at <https://faucet.celo.org/celo-sepolia>.
4. Go to **Register an agent**:
   ```
   [ Wallet ] ──▶ [ Details ] ──▶ [ Sign ] ──▶ [ Done ]
    connect        name +          approve in    agent ID +
    MetaMask       description     MetaMask      explorer link
   ```
5. Open **Agents**. Your agent appears with the yellow **Payday** badge (the list refreshes within a minute).

### Run a payout (operator, command line)

The full owner → agent → refusal → revoke flow runs as one script on Celo Sepolia:

```sh
pnpm e2e:altana
```

It deploys the router, sets the limits, grants a session key, makes payouts, tries every
refused action listed above, revokes the key, and writes the results to
`deployments/altana-testnet.json` (which the web app's proof window reads).

---

## Run it locally

Needs **Node 22.13+**, **pnpm 10** and **Foundry**.

```sh
pnpm install
pnpm wallets:testnet   # writes .env with testnet-only keys, if none exists
pnpm balances          # then fund AGENT_OPERATOR and OWNER from the Celo Sepolia faucet
pnpm test && pnpm test:contracts
pnpm e2e:altana        # session key, caps, allowlist and revoke on Celo Sepolia
pnpm register:agent    # ERC-8004 registration on Celo Sepolia (fund ENTRY_WALLET)
pnpm quote 5           # live indicative USD₮ → cNGN quote (mainnet, read-only)

pnpm --filter @payday/web dev   # web app on http://localhost:3000
```

Keys are read only from `.env`, which is git-ignored. Never commit it.

---

## Project layout

```
payday/
├── apps/
│   ├── web/            Next.js app: landing, agents marketplace, registration
│   └── worker/         payout worker (skeleton)
├── packages/
│   ├── core/           config, chain clients, tagged tx builder, Altana policy,
│   │                   Textile client, ERC-8004 reader
│   └── db/             Prisma schema
├── contracts/          PayoutRouter (Foundry) + tests
├── scripts/            e2e run, agent registration, quotes, secret scan
├── deployments/        recorded Celo Sepolia run (read by the web app)
└── docs/               integration notes, images
```

More detail: [docs/INTEGRATION_NOTES.md](docs/INTEGRATION_NOTES.md), [DECISIONS.md](DECISIONS.md), [REPORT.md](REPORT.md).

---

## Built on

| | |
|---|---|
| **Celo** | the chain: low fees, stablecoins, fast finality |
| **Altana** | smart wallet with scoped, expiring session keys |
| **Textile FX** | USD₮ → cNGN quotes and swaps |
| **USD₮ / cNGN** | the stablecoins in and out |
| **ERC-8004** | public agent identity registry |
| **ERC-8021** | attribution tag on every Payday transaction |

---

## What is proven and what is not

| | Status |
|---|---|
| Session key, caps, allowlist, revoke | ✔ proven on Celo Sepolia |
| Onchain refusals of every misuse above | ✔ proven on Celo Sepolia |
| ERC-8004 agent registration (agent #1222) | ✔ on Celo Sepolia |
| Live Textile indicative quote | ✔ read-only on Celo mainnet (small sizes only right now) |
| Textile swap (firm RFQ) | ✘ not built yet |
| Mainnet payouts | ✘ not run yet |
| Registration from a browser wallet | built, not yet tested with a real wallet |

Known limits of the design are listed in [DECISIONS.md](DECISIONS.md).
