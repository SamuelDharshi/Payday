import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { AgentSummary } from "@payday/core/agents";
import { AgentCard } from "./AgentCard";

type Props = { agents: AgentSummary[]; chainId: number };

/** The newest registrations, straight from the registry. */
export function AgentsTeaser({ agents, chainId }: Props) {
  return (
    <section id="teaser" className="relative z-10 bg-bg py-24">
      <div className="mx-auto w-full max-w-[1100px] px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-[clamp(1.8rem,4vw,2.8rem)] leading-tight">Agents on Celo</h2>
            <p className="mt-2 text-muted">Live from the ERC-8004 registry.</p>
          </div>
          <Link
            href="/agents"
            className="group inline-flex h-11 items-center gap-2 rounded-lg border border-line-strong px-5 transition-colors hover:border-accent"
          >
            See all agents
            <ArrowRight size={16} className="transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
        {agents.length > 0 && (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {agents.map((agent, index) => (
              <AgentCard key={agent.agentId} agent={agent} chainId={chainId} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
