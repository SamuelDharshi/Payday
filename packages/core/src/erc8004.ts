import { parseAbi, type Address } from "viem";

/** Source: https://docs.celo.org/build-on-celo/build-with-ai/8004 */
export const IDENTITY_REGISTRY: Record<number, Address> = {
  42220: "0x8004A169FB4a3325136EB29fA0ceB6D2e539a432",
  11142220: "0x8004A818BFB912233c491871b3d84c89A494BD9e",
};

export const identityRegistryAbi = parseAbi([
  "function register(string agentURI) returns (uint256 agentId)",
  "function setAgentURI(uint256 agentId, string newURI)",
  "event Registered(uint256 indexed agentId, string agentURI, address indexed owner)",
]);

type Input = { chainId: number; agentId?: bigint; appUrl?: string; name?: string; description?: string };

const DEFAULT_DESCRIPTION =
  "Pays a team's contributors in local stablecoin from the owner's wallet, within limits enforced onchain.";

export function buildRegistration({ chainId, agentId, appUrl, name, description }: Input) {
  const registry = IDENTITY_REGISTRY[chainId];
  if (!registry) throw new Error(`No ERC-8004 identity registry for chain ${chainId}`);
  // Only publish an endpoint other people can actually reach.
  const services = appUrl?.startsWith("https://") ? [{ name: "web", endpoint: appUrl }] : [];

  return {
    type: "https://eips.ethereum.org/EIPS/eip-8004#registration-v1",
    name: name?.trim() || "Payday",
    description: description?.trim() || DEFAULT_DESCRIPTION,
    services,
    x402Support: false,
    active: true,
    registrations:
      agentId === undefined ? [] : [{ agentId: Number(agentId), agentRegistry: `eip155:${chainId}:${registry}` }],
  };
}

export function toDataUri(registration: ReturnType<typeof buildRegistration>): string {
  // TextEncoder + btoa work in the browser and in Node.
  const bytes = new TextEncoder().encode(JSON.stringify(registration));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:application/json;base64,${btoa(binary)}`;
}
