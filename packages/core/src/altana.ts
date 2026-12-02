import { createClient, type SessionPermissions } from "@altananetwork/sdk";
import type { Address } from "viem";
import type { NetworkSettings } from "./config";

/**
 * appCode puts our code in Altana's own ERC-8021 suffix ("altana,<code>"), so
 * calls must NOT be pre-tagged. agentIdentity is off because the ERC-8004
 * registration has to come from the entry wallet.
 */
export function altanaClientFor(settings: NetworkSettings, attributionCode: string) {
  return createClient({ chains: [settings.altana], appCode: attributionCode, agentIdentity: false });
}

export const PAYOUT_SIGNATURE = "payout(address,address,uint256)";

export type SessionPolicy = {
  payoutRouter: Address;
  /** Textile reactor. Absent on testnet. */
  swapTarget?: Address;
  /** Monthly caps in atomic units. Every token the key can move needs one. */
  tokenCaps: { token: Address; limit: bigint }[];
  /** Daily cap on the native coin, which pays the relay fee. */
  nativeFeeCapPerDay: bigint;
};

/**
 * The agent's whole authority. No ERC-20 transfer or approve, and nothing on
 * the router except payout, so the key cannot edit the recipient allowlist.
 */
export function sessionPermissions(policy: SessionPolicy): SessionPermissions {
  return {
    calls: [
      { to: policy.payoutRouter, signature: PAYOUT_SIGNATURE },
      ...(policy.swapTarget ? [{ to: policy.swapTarget }] : []),
    ],
    spend: [
      ...policy.tokenCaps.map(({ token, limit }) => ({ token, limit, period: "month" as const })),
      { limit: policy.nativeFeeCapPerDay, period: "day" as const },
    ],
  };
}
