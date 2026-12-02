"use client";

import { Search } from "lucide-react";
import type { AgentSummary } from "@payday/core/agents";
import { useMemo, useState } from "react";
import { AgentCard } from "./AgentCard";

type Props = { agents: AgentSummary[]; chainId: number };
type Tab = "all" | "payday";

export function AgentsGrid({ agents, chainId }: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [query, setQuery] = useState("");

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return agents.filter(
      (agent) =>
        (tab === "all" || agent.viaPayday) &&
        (!needle || agent.name.toLowerCase().includes(needle) || agent.agentId === needle),
    );
  }, [agents, tab, query]);

  const payday = agents.filter((agent) => agent.viaPayday).length;
  const tabs: [Tab, string][] = [
    ["all", `All ${agents.length}`],
    ["payday", `Via Payday ${payday}`],
  ];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Filter agents" className="flex gap-1 rounded-xl border border-line bg-surface p-1">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`h-10 rounded-lg px-4 text-sm transition-colors duration-150 ${
                tab === key ? "bg-accent font-medium text-accent-ink" : "text-muted hover:text-ink"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search by name or id</span>
          <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name or id"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </label>
      </div>

      {shown.length === 0 ? (
        <p className="mt-16 text-center text-muted">No agents match.</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((agent, index) => (
            <AgentCard key={agent.agentId} agent={agent} chainId={chainId} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
