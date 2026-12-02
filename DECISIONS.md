# Decisions

1. **PayoutRouter** enforces the recipient allowlist, because Altana permissions cannot restrict arguments.
2. **Swap approval is an owner action.** The session key may not call `approve`, so the owner approves USD₮ to the Textile reactor (bounded) at grant time, and cNGN to the router.
3. **Two bounds on payouts:** the session spend cap and the router allowance.
4. **Altana tagging via `appCode`**, not manual suffixes. Plain-key transactions go through `buildAndSendTx`.
5. **`payday_testnet`** is the attribution code on testnet when no tag is issued. Mainnet refuses to run without `ATTRIBUTION_TAG`.
6. **Altana `agentIdentity: false`** so ERC-8004 registration comes only from the entry wallet.
7. **Public RPC fallback on testnet only.**
8. **Private-key owner for scripted testnet runs** (`OWNER_PRIVATE_KEY_TESTNET`). The product uses a passkey owner.
9. **Planning documents are git-ignored** since the repo is public.
10. **`TEXTILE_API_BASE`** replaces the testnet/mainnet pair: Textile has no Celo testnet.
11. **TypeScript 5.9 and Prisma 7** rather than the newer major or release-candidate versions.

## Approved by the owner, 30 Nov (items 7–9)
- **Router cap.** `PayoutRouter` holds an owner-set cap per token and period, and fails closed with no cap. The cNGN payout leg does not rely on Altana's cap.
- **Refusal proof.** Record Altana's relay error data for refused session calls, and mine two reverted `payout` transactions (unlisted recipient, over the period cap). Those two are sent by the wallet's **owner key**, since the relay does not mine a refused session call. They prove the router's rules, not the session key's limits, and must be described that way.
- **Tag check.** Every transaction in the testnet run is checked for our code in the mined calldata.

## Known limits
- Router periods are fixed windows, so up to twice the cap can be paid across one boundary. The allowance bounds the total.
- The recipient allowlist protects payouts only. The session key may call the Textile reactor, so a compromised agent could accept a bad-rate order. The USD₮ spend cap and allowance bound that loss.
- Altana's spend cap **does** count tokens pulled by a third party: with a cap of 5, a router `transferFrom` of 10 was refused with `ExceededSpendLimit` (Sepolia, 1 Dec). Tested through our router, not yet through the Textile reactor.
- Over-cap attempts are refused by the relay before mining, which gives revert data and no reverted transaction hash.
- Session grant and revoke transactions are untagged (SDK 1.2.0 limit). We have not patched the SDK. Payouts and owner calls are tagged.
