import { parseAbiItem, type Address, type Hex, type PublicClient } from "viem";
import { hasSuffix } from "./attribution";
import { IDENTITY_REGISTRY } from "./erc8004";

const registeredEvent = parseAbiItem(
  "event Registered(uint256 indexed agentId, string agentURI, address indexed owner)",
);

export type AgentService = { name: string; endpoint: string };

export type AgentSummary = {
  agentId: string;
  owner: Address;
  name: string;
  description: string;
  services: AgentService[];
  active: boolean;
  /** Where the registration file lives: inline data, or a link we do not fetch. */
  source: "inline" | "external";
  txHash: Hex;
  blockNumber: string;
  /** True when the registering transaction ends with Payday's attribution tag. */
  viaPayday: boolean;
};

const NAME_MAX = 60;
const DESCRIPTION_MAX = 280;

const isControl = (char: string) => {
  const code = char.charCodeAt(0);
  return code < 32 || code === 127;
};

const clean = (value: unknown, max: number): string =>
  typeof value === "string"
    ? Array.from(value, (char) => (isControl(char) ? " " : char)).join("").trim().slice(0, max)
    : "";

/**
 * Reads a registration file. Only inline `data:` URIs are decoded: a URI on chain is
 * attacker-controlled, so the server never fetches it.
 */
export function parseRegistration(uri: string): Pick<AgentSummary, "name" | "description" | "services" | "active" | "source"> {
  const fallback = { name: "Unnamed agent", description: "", services: [], active: true, source: "external" as const };
  const match = /^data:application\/json(?:;charset=[^;,]+)?(;base64)?,(.*)$/s.exec(uri);
  if (!match) return fallback;
  try {
    const body = match[1] ? Buffer.from(match[2]!, "base64").toString("utf8") : decodeURIComponent(match[2]!);
    const json = JSON.parse(body) as Record<string, unknown>;
    const services = Array.isArray(json.services)
      ? json.services
          .map((item) => item as Record<string, unknown>)
          .filter((item) => typeof item.endpoint === "string" && item.endpoint.startsWith("https://"))
          .slice(0, 4)
          .map((item) => ({ name: clean(item.name, 24) || "link", endpoint: String(item.endpoint).slice(0, 200) }))
      : [];
    return {
      name: clean(json.name, NAME_MAX) || "Unnamed agent",
      description: clean(json.description, DESCRIPTION_MAX),
      services,
      active: json.active !== false,
      source: "inline",
    };
  } catch {
    return fallback;
  }
}

type ListOptions = {
  client: PublicClient;
  chainId: number;
  /** Payday's attribution code, to flag registrations made through the app. */
  paydayCode: string;
  /** The RPC refuses wide ranges, so the scan walks back in windows. */
  windows?: number;
  windowSize?: bigint;
  limit?: number;
};

/** Newest registrations first, read straight from the ERC-8004 Identity Registry. */
export async function listRecentAgents(options: ListOptions): Promise<AgentSummary[]> {
  const { client, chainId, paydayCode, windows = 8, windowSize = 90_000n, limit = 60 } = options;
  const registry = IDENTITY_REGISTRY[chainId];
  if (!registry) throw new Error(`No ERC-8004 identity registry for chain ${chainId}`);

  const head = await client.getBlockNumber();
  const ranges = Array.from({ length: windows }, (_, i) => {
    const to = head - BigInt(i) * windowSize;
    const from = to - windowSize + 1n;
    return { fromBlock: from < 0n ? 0n : from, toBlock: to };
  });

  const batches = await Promise.all(
    ranges.map((range) => client.getLogs({ address: registry, event: registeredEvent, ...range })),
  );
  const logs = batches
    .flat()
    .sort((a, b) => Number(b.blockNumber! - a.blockNumber!) || Number(b.logIndex! - a.logIndex!))
    .slice(0, limit);

  return Promise.all(
    logs.map(async (log) => {
      const { agentId, agentURI, owner } = log.args;
      const { input } = await client.getTransaction({ hash: log.transactionHash! });
      return {
        agentId: agentId!.toString(),
        owner: owner!,
        ...parseRegistration(agentURI!),
        txHash: log.transactionHash!,
        blockNumber: log.blockNumber!.toString(),
        viaPayday: hasSuffix(input, paydayCode),
      };
    }),
  );
}
