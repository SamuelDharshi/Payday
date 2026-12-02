import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

type Raw = { step: string; outcome: string; tx?: string };

export type EventKind = "setup" | "pay" | "refused" | "reverted" | "revoke";
export type ProofEvent = { label: string; kind: EventKind; tx?: string };
export type Proof = {
  chainId: number;
  router?: string;
  /** Parsed from the recorded setup step, so it always matches the run. */
  limits: { cap: string; period: string; allowance: string } | null;
  events: ProofEvent[];
  refused: number;
  reverted: number;
};

/** Short names for the steps `pnpm e2e:altana` records. Anything unknown is skipped, never guessed. */
const RULES: [RegExp, EventKind, string | ((m: RegExpExecArray) => string)][] = [
  [/^deploy PayoutRouter/, "setup", "Deploy router"],
  [/^deploy TestToken/, "setup", "Deploy test token"],
  [/^mint /, "setup", "Mint test token"],
  [/^owner sets/, "setup", "Set limits"],
  [/^grant session key/, "setup", "Grant session key"],
  [/^session payout of (\d+)/, "pay", (m) => `Pay ${m[1]}`],
  [/^control: session payout of (\d+)/, "pay", (m) => `Pay ${m[1]}`],
  [/^session: over router cap/, "refused", "Over the cap"],
  [/^session: unlisted recipient/, "refused", "Unlisted recipient"],
  [/^session: add a recipient/, "refused", "Add a recipient"],
  [/^session: raise the router cap/, "refused", "Raise the cap"],
  [/^session: direct token transfer/, "refused", "Direct transfer"],
  [/^mined revert \((\w+)\)/, "reverted", (m) => `Reverted: ${m[1]}`],
  [/^revoke session/, "revoke", "Revoke key"],
  [/^session: payout after revoke/, "refused", "Pay after revoke"],
];

/** The Celo Sepolia run, read from deployments/. Null if the file is not there. */
export function getProof(): Proof | null {
  let raw: Raw[];
  try {
    raw = JSON.parse(readFileSync(join(process.cwd(), "..", "..", "deployments", "altana-testnet.json"), "utf8"));
  } catch {
    return null;
  }
  const events: ProofEvent[] = [];
  let router: string | undefined;
  let limits: Proof["limits"] = null;
  for (const entry of raw) {
    for (const [pattern, kind, name] of RULES) {
      const match = pattern.exec(entry.step);
      if (!match) continue;
      events.push({ kind, label: typeof name === "function" ? name(match) : name, tx: entry.tx });
      break;
    }
    const set = /router cap (\d+) per (\d+) days, allowance (\d+)/.exec(entry.step);
    if (set) limits = { cap: set[1]!, period: set[2]!, allowance: set[3]! };
    router ??= /^deploy PayoutRouter\S* at (0x[0-9a-fA-F]{40})/.exec(entry.step)?.[1];
  }
  return {
    chainId: 11142220,
    router,
    limits,
    events,
    refused: events.filter((event) => event.kind === "refused").length,
    reverted: events.filter((event) => event.kind === "reverted").length,
  };
}
