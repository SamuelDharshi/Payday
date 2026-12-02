import { NextResponse } from "next/server";
import { appSettings, getAgents } from "../../../lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = appSettings();
  try {
    const agents = await getAgents();
    return NextResponse.json({ chainId: settings.chain.id, network: settings.network, agents });
  } catch (error) {
    console.error("agents: registry read failed", error);
    return NextResponse.json({ error: "Could not read the registry" }, { status: 502 });
  }
}
