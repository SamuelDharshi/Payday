import type { EventKind, Proof } from "../lib/proof";
import { ExplorerLink } from "./ExplorerLink";

const KIND: Record<EventKind, { label: string; bar: string; dot: string; row: number }> = {
  setup: { label: "Setup", bar: "bg-surface-2 text-muted", dot: "bg-muted", row: 1 },
  pay: { label: "Paid", bar: "bg-ok text-accent-ink", dot: "bg-ok", row: 2 },
  refused: { label: "Refused", bar: "bg-accent text-accent-ink", dot: "bg-accent", row: 3 },
  reverted: { label: "Reverted", bar: "bg-danger text-accent-ink", dot: "bg-danger", row: 4 },
  revoke: { label: "Revoked", bar: "bg-ink text-accent-ink", dot: "bg-ink", row: 5 },
};


/** An app window built from the real Celo Sepolia run: what the agent did and what the wallet refused. */
export function ProofWindow({ proof }: { proof: Proof }) {
  const activity = proof.events.filter((event) => event.kind !== "setup");
  const columns = proof.events.length;
  const limitRows = proof.limits
    ? [
        ["Router cap", `${proof.limits.cap} per ${proof.limits.period} days`],
        ["Allowance", proof.limits.allowance],
      ]
    : [];

  return (
    <div className="panel mx-auto mt-16 w-full max-w-[1130px] overflow-hidden text-left">
      <div className="flex items-center gap-4 px-5 py-4">
        <div className="flex gap-2" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <span className="label">Wallet · Celo Sepolia</span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 px-3 pb-3 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="panel-inset p-4" aria-label="Session activity">
          <div className="flex items-center justify-between">
            <span className="label">Session activity</span>
            <span className="label text-ok">Live run</span>
          </div>
          <ul className="mt-3 max-h-[340px] divide-y divide-line overflow-y-auto pr-1">
            {activity.map((event, index) => (
              <li key={`${event.label}-${index}`} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="flex min-w-0 items-center gap-3">
                  <span className={`size-2 shrink-0 rounded-full ${KIND[event.kind].dot}`} />
                  <span className="truncate">{event.label}</span>
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  <span className="label hidden sm:inline">{KIND[event.kind].label}</span>
                  {event.tx ? (
                    <ExplorerLink chainId={proof.chainId} kind="tx" value={event.tx} />
                  ) : (
                    <span className="label w-[110px] whitespace-nowrap text-right">No tx</span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid min-w-0 gap-3">
          <section className="panel-inset p-4" aria-label="Limits">
            <span className="label">Limits</span>
            <dl className="mt-3 grid gap-2.5 text-sm">
              {limitRows.map(([name, value]) => (
                <div key={name} className="flex items-center justify-between gap-3">
                  <dt className="text-muted">{name}</dt>
                  <dd className="tabular rounded-md bg-surface-2 px-2.5 py-1">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          {proof.router && (
            <section className="panel-inset p-4" aria-label="Router">
              <span className="label">Router contract</span>
              <div className="mt-2">
                <ExplorerLink chainId={proof.chainId} kind="address" value={proof.router} />
              </div>
              <a
                href={`https://repo.sourcify.dev/${proof.chainId}/${proof.router}`}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block px-1.5 text-sm text-muted underline decoration-line-strong underline-offset-4 hover:text-ink"
              >
                Verified source
              </a>
            </section>
          )}
        </div>
      </div>

      <section className="panel-inset m-3 mt-0 hidden overflow-x-auto p-4 md:block" aria-label="Timeline">
        <span className="label">Actions</span>
        <div
          className="mt-3 grid min-w-[620px] items-center gap-x-1 gap-y-2"
          style={{ gridTemplateColumns: `84px repeat(${columns}, minmax(0, 1fr))` }}
        >
          {(Object.keys(KIND) as EventKind[]).map((kind) => (
            <span key={kind} className="text-sm text-muted" style={{ gridColumn: 1, gridRow: KIND[kind].row }}>
              {KIND[kind].label}
            </span>
          ))}
          {proof.events.map((event, index) => (
            <span
              key={`${event.label}-${index}`}
              title={event.label}
              className={`block h-6 rounded-md ${KIND[event.kind].bar}`}
              style={{ gridColumn: index + 2, gridRow: KIND[event.kind].row }}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
