import type { Metadata } from "next";
import Link from "next/link";
import { AgentsGrid } from "../../components/AgentsGrid";
import { Footer } from "../../components/Footer";
import { CHAIN_NAMES } from "../../lib/explorer";
import { appSettings, getAgents } from "../../lib/server";

export const metadata: Metadata = { title: "Agents" };
export const dynamic = "force-dynamic";

export default async function AgentsPage() {
  const chainId = appSettings().chain.id;
  const agents = await getAgents().catch(() => null);

  return (
    <>
      <main className="mx-auto min-h-svh w-full max-w-[1100px] px-4 pt-32 pb-24">
        <header className="enter flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[clamp(2rem,5vw,3.2rem)] leading-tight">Agents</h1>
            <p className="mt-2 text-muted">
              Recent registrations on {CHAIN_NAMES[chainId] ?? "Celo"}, read from the ERC-8004 registry.
            </p>
          </div>
          <Link
            href="/agents/register"
            className="inline-flex h-11 items-center rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px"
          >
            Register an agent
          </Link>
        </header>

        <div className="mt-10">
          {agents ? (
            <AgentsGrid agents={agents} chainId={chainId} />
          ) : (
            <p className="rounded-2xl border border-line bg-surface p-6 text-muted">
              The registry could not be read right now. Try again in a minute.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
