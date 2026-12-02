import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { AgentSummary } from "@payday/core/agents";
import { Suspense } from "react";
import { ExplorerLink } from "./ExplorerLink";
import { QuoteFallback, QuotePanel } from "./QuotePanel";

type Props = { agents: AgentSummary[]; chainId: number };

function Bar({ used, of }: { used: number; of: number }) {
  return (
    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2" role="img" aria-label={`${used} of ${of} used`}>
      <div className="h-full rounded-full bg-accent" style={{ width: `${(used / of) * 100}%` }} />
    </div>
  );
}

export function Features({ agents, chainId }: Props) {
  return (
    <section id="features" className="scroll-mt-32 px-8 py-24 sm:px-12">
      <h2 className="h2 mx-auto max-w-[900px] text-center">
        Set. Swap. <span className="text-accent">Settle.</span>
      </h2>

      <div className="mx-auto mt-16 grid max-w-[1130px] grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-2">
        <article className="panel flex min-w-0 flex-col gap-6 p-6 sm:p-8">
          <div>
            <h3 className="h3">Set the limits.</h3>
            <p className="mt-4 text-ink/75">
              Choose who gets paid and how much per month. The wallet enforces it, not the agent.
            </p>
          </div>
          <div className="panel-inset mt-auto p-5">
            <div className="flex items-center justify-between">
              <span className="label">Monthly cap</span>
              <span className="tabular text-sm">11 / 100</span>
            </div>
            <Bar used={11} of={100} />
            <ul className="mt-5 divide-y divide-line text-sm">
              <li className="flex items-center justify-between py-2.5">
                <span>Listed recipient</span>
                <span className="label text-ok">Allowed</span>
              </li>
              <li className="flex items-center justify-between py-2.5">
                <span>Anyone else</span>
                <span className="label text-accent">Refused</span>
              </li>
            </ul>
            <p className="label mt-3">Celo Sepolia run</p>
          </div>
        </article>

        <article className="panel flex min-w-0 flex-col gap-6 p-6 sm:p-8">
          <div>
            <h3 className="h3">Swap at a live rate.</h3>
            <p className="mt-4 text-ink/75">
              The agent asks Textile for a USD₮ to cNGN quote and swaps at that rate.
            </p>
          </div>
          <Suspense fallback={<QuoteFallback />}>
            <QuotePanel />
          </Suspense>
        </article>

        <article className="panel grid min-w-0 gap-8 p-6 sm:p-8 md:col-span-2 md:grid-cols-[1fr_1.2fr] md:items-center">
          <div>
            <h3 className="h3">Agents you can look up.</h3>
            <p className="mt-4 max-w-sm text-ink/75">
              Every agent has an onchain identity on the ERC-8004 registry. Check who it is before you pay.
            </p>
            <Link
              href="/agents"
              className="group mt-6 inline-flex h-12 items-center gap-2 rounded-xl border border-line-strong px-5 transition-colors hover:border-accent"
            >
              See all agents
              <ArrowRight size={16} className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="panel-inset min-w-0 overflow-hidden p-3 sm:p-4">
            <span className="label">Newest on the registry</span>
            {agents.length > 0 ? (
              <ul className="mt-2 divide-y divide-line">
                {agents.map((agent) => (
                  <li key={agent.agentId} className="flex items-center justify-between gap-3 py-3 text-sm">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{agent.name}</span>
                      <span className="tabular text-xs text-muted">#{agent.agentId}</span>
                    </span>
                    <ExplorerLink chainId={chainId} kind="address" value={agent.owner} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted">The registry could not be read right now.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
