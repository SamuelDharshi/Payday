"use client";

import { ExternalLink } from "lucide-react";
import type { AgentSummary } from "@payday/core/agents";
import type { PointerEvent } from "react";
import { identicon } from "../lib/identicon";
import { ExplorerLink } from "./ExplorerLink";
import { Logo } from "./Logo";

type Props = { agent: AgentSummary; chainId: number; index?: number };

function Avatar({ id }: { id: string }) {
  const grid = identicon(id);
  return (
    <div className="grid size-12 shrink-0 grid-cols-5 gap-px rounded-lg bg-surface-2 p-1.5" aria-hidden="true">
      {grid.flat().map((on, i) => (
        <span key={i} className={on ? "bg-accent" : "bg-transparent"} />
      ))}
    </div>
  );
}

export function AgentCard({ agent, chainId, index = 0 }: Props) {
  function track(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--mx", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--my", `${event.clientY - box.top}px`);
  }

  return (
    <article
      onPointerMove={track}
      style={{ ["--i" as string]: Math.min(index, 12) }}
      className="enter spotlight flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-accent/50"
    >
      <div className="flex items-start gap-3">
        <Avatar id={agent.agentId} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-sub text-lg font-medium">{agent.name}</h3>
          <p className="tabular text-xs text-muted">#{agent.agentId}</p>
        </div>
        {agent.viaPayday && (
          <span className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-1 text-xs font-medium text-accent-ink">
            <Logo size={12} />
            Payday
          </span>
        )}
      </div>

      <p className="line-clamp-3 min-h-[4.5em] text-sm text-muted">{agent.description || "No description."}</p>

      {agent.services.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {agent.services.map((service) => (
            <li key={service.endpoint}>
              <a
                href={service.endpoint}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs text-ink transition-colors hover:border-accent"
              >
                {service.name}
                <ExternalLink size={11} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1">
          Owner <ExplorerLink chainId={chainId} kind="address" value={agent.owner} />
        </span>
        <span className="inline-flex items-center gap-1">
          Tx <ExplorerLink chainId={chainId} kind="tx" value={agent.txHash} />
        </span>
      </div>
    </article>
  );
}
