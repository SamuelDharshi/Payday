"use client";

import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";
import { addressUrl, shorten, txUrl } from "../lib/explorer";

type Props = { chainId: number; kind: "tx" | "address"; value: string };

/** A hash or address: shortened, linked to the right explorer in a new tab, with a copy button. */
export function ExplorerLink({ chainId, kind, value }: Props) {
  const [copied, setCopied] = useState(false);
  const href = kind === "tx" ? txUrl(chainId, value) : addressUrl(chainId, value);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      setCopied(false);
    }
  }

  return (
    <span className="inline-flex items-center gap-1">
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="tabular inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1 text-sm text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-accent"
      >
        {shorten(value)}
        <ExternalLink size={13} aria-hidden="true" />
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "Copied" : `Copy ${kind === "tx" ? "transaction hash" : "address"}`}
        className="inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:text-ink"
      >
        {copied ? <Check size={14} className="text-ok" /> : <Copy size={14} />}
      </button>
    </span>
  );
}
