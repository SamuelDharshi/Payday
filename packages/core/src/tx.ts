import type { Account, Address, Chain, Hex, PublicClient, Transport, WalletClient } from "viem";
import { withSuffix } from "./attribution";

export type TxRequest = {
  /** Omit to deploy a contract. */
  to?: Address;
  data?: Hex;
  value?: bigint;
};

export type TxDeps = {
  publicClient: Pick<PublicClient, "call" | "waitForTransactionReceipt">;
  walletClient: WalletClient<Transport, Chain, Account>;
  attributionCode: string;
};

/**
 * The only path for transactions sent from a plain key. Appends the ERC-8021
 * suffix, simulates, sends, and waits for a successful receipt.
 * Altana wallet calls are tagged by the Altana client instead (see altana.ts).
 */
export async function buildAndSendTx(deps: TxDeps, request: TxRequest) {
  const { publicClient, walletClient, attributionCode } = deps;
  const data = withSuffix(request.data, attributionCode);
  const tx = { to: request.to, data, value: request.value ?? 0n };

  await publicClient.call({ account: walletClient.account, ...tx });
  const hash = await walletClient.sendTransaction(tx);
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "success") throw new Error(`Transaction ${hash} reverted`);
  return { hash, receipt };
}

/**
 * Mines a transaction that must revert, to leave public proof of an onchain rule.
 * Tagged like any other. Refuses to send if simulation says it would succeed.
 * Gas is explicit because estimation fails for a reverting call.
 */
export async function sendExpectingRevert(deps: TxDeps, request: TxRequest, gas = 200_000n) {
  const { publicClient, walletClient, attributionCode } = deps;
  const tx = { to: request.to, data: withSuffix(request.data, attributionCode), value: request.value ?? 0n };

  const wouldSucceed = await publicClient.call({ account: walletClient.account, ...tx }).then(
    () => true,
    () => false,
  );
  if (wouldSucceed) throw new Error("Expected a revert, but simulation succeeds: nothing was sent");

  const hash = await walletClient.sendTransaction({ ...tx, gas });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  if (receipt.status !== "reverted") throw new Error(`Transaction ${hash} did not revert`);
  return { hash, receipt };
}
