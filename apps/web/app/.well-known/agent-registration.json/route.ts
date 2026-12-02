import { buildRegistration, NETWORKS, parseNetwork } from "@payday/core";

export const dynamic = "force-dynamic";

export function GET() {
  const { chain } = NETWORKS[parseNetwork(process.env.NETWORK || "testnet")];
  const id = process.env.ERC8004_AGENT_ID;
  return Response.json(
    buildRegistration({
      chainId: chain.id,
      agentId: id ? BigInt(id) : undefined,
      appUrl: process.env.NEXT_PUBLIC_APP_URL,
    }),
  );
}
