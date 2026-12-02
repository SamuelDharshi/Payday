import "server-only";
import { attributionCode, listRecentAgents, loadSettings, publicClientFor, type AgentSummary } from "@payday/core";

export function appSettings() {
  return loadSettings({ ...process.env, NETWORK: process.env.NETWORK || "testnet" });
}

let cache: { at: number; agents: AgentSummary[] } | undefined;
const TTL_MS = 60_000;

/** Recent registry entries, cached for a minute so a page view does not hit the RPC every time. */
export async function getAgents(): Promise<AgentSummary[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.agents;
  const settings = appSettings();
  const agents = await listRecentAgents({
    client: publicClientFor(settings),
    chainId: settings.chain.id,
    paydayCode: attributionCode(settings.network, process.env.ATTRIBUTION_TAG),
  });
  cache = { at: Date.now(), agents };
  return agents;
}
