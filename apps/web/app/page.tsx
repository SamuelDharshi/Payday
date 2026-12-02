import { loadSettings, publicClientFor } from "@payday/core";

export const dynamic = "force-dynamic";

export default async function Home() {
  const settings = loadSettings({ ...process.env, NETWORK: process.env.NETWORK || "testnet" });
  const block = await publicClientFor(settings).getBlockNumber();
  return (
    <main className="space-y-2">
      <h1 className="text-2xl font-semibold">Payday</h1>
      <p>
        Network: {settings.network} (chain {settings.chain.id}), latest block {block.toString()}
      </p>
      <p>Wallet, payouts and receipts are not built yet.</p>
    </main>
  );
}
