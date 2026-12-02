/** Block explorers by chain id. Never hardcode one explorer. */
const EXPLORERS: Record<number, string> = {
  42220: "https://celoscan.io",
  11142220: "https://sepolia.celoscan.io",
};

export const CHAIN_NAMES: Record<number, string> = {
  42220: "Celo",
  11142220: "Celo Sepolia",
};

export function explorerBase(chainId: number): string {
  const base = EXPLORERS[chainId];
  if (!base) throw new Error(`No explorer configured for chain ${chainId}`);
  return base;
}

export const txUrl = (chainId: number, hash: string) => `${explorerBase(chainId)}/tx/${hash}`;
export const addressUrl = (chainId: number, address: string) => `${explorerBase(chainId)}/address/${address}`;

export const shorten = (value: string, head = 6, tail = 4) =>
  value.length <= head + tail + 1 ? value : `${value.slice(0, head)}…${value.slice(-tail)}`;
