import { toDataSuffix } from "@celo/attribution-tags";
import { concat, type Hex } from "viem";
import type { Network } from "./config";

/** Used only on testnet, where nothing is counted and no tag may have been issued yet. */
export const TESTNET_ATTRIBUTION_CODE = "payday_testnet";

export function attributionCode(network: Network, configured: string | undefined): string {
  const code = configured?.trim();
  if (code) return code;
  if (network === "testnet") return TESTNET_ATTRIBUTION_CODE;
  throw new Error("ATTRIBUTION_TAG is required on mainnet: an untagged transaction can never be counted");
}

export function attributionSuffix(code: string): Hex {
  return toDataSuffix(code) as Hex;
}

export function hasSuffix(data: Hex, code: string): boolean {
  return data.toLowerCase().endsWith(attributionSuffix(code).slice(2).toLowerCase());
}

export function withSuffix(data: Hex | undefined, code: string): Hex {
  const calldata = data ?? "0x";
  return hasSuffix(calldata, code) ? calldata : concat([calldata, attributionSuffix(code)]);
}
