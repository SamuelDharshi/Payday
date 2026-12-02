import { createPublicClient, createWalletClient, http, type Hex } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import type { NetworkSettings } from "./config";

type Settings = NetworkSettings & { rpcUrl: string };

export function publicClientFor(settings: Settings) {
  return createPublicClient({ chain: settings.chain, transport: http(settings.rpcUrl) });
}

export function walletClientFor(settings: Settings, privateKey: Hex) {
  return createWalletClient({
    account: privateKeyToAccount(privateKey),
    chain: settings.chain,
    transport: http(settings.rpcUrl),
  });
}

/** Refuses to continue if the RPC serves a different chain than NETWORK says. */
export async function assertChain(settings: Settings): Promise<void> {
  const actual = await publicClientFor(settings).getChainId();
  if (actual !== settings.chain.id) {
    throw new Error(`RPC for ${settings.network} returned chain ${actual}, expected ${settings.chain.id}`);
  }
}
