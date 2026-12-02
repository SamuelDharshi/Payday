import { Check } from "lucide-react";
import Link from "next/link";
import type { Proof } from "../lib/proof";
import { addressUrl } from "../lib/explorer";

const RULES = [
  "Pays only recipients you listed",
  "Stops at the monthly cap",
  "Can't change its own limits",
  "Can't send tokens anywhere else",
  "One transaction revokes its key",
];

export function Protection({ proof }: { proof: Proof | null }) {
  return (
    <section id="protection" className="scroll-mt-32 px-8 py-24 sm:px-12">
      <h2 className="h2 mx-auto max-w-[900px] text-center">
        The agent pays. <span className="text-accent">Nothing else.</span>
      </h2>
      <p className="mx-auto mt-6 max-w-xl text-center text-lg text-ink/75">
        Limits live in your wallet and a small contract, not in the agent.
      </p>

      <div className="panel mx-auto mt-16 grid max-w-[1130px] gap-8 p-8 md:grid-cols-2 md:p-10">
        <div>
          <h3 className="h3 max-w-sm">What the wallet enforces.</h3>
          <ul className="mt-8 grid gap-4">
            {RULES.map((rule) => (
              <li key={rule} className="flex items-center gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
                  <Check size={16} />
                </span>
                {rule}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl border-[3px] border-accent bg-surface-2 p-8 shadow-[0_0_30px_rgb(252_255_82/0.12)]">
          <span className="label text-accent">Onchain proof</span>
          {proof ? (
            <>
              <p className="tabular mt-5 text-6xl tracking-tight">
                {proof.refused}
                <span className="ml-3 text-2xl text-muted">refused</span>
              </p>
              <p className="mt-4 text-ink/75">
                Calls the wallet turned down in a live run on Celo Sepolia, plus {proof.reverted} reverted transactions
                with explorer links.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {proof.router && (
                  <a
                    href={addressUrl(proof.chainId, proof.router)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-12 items-center rounded-xl bg-accent px-5 font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px"
                  >
                    View the contract
                  </a>
                )}
                <Link href="/#faq" className="text-sm underline decoration-line-strong underline-offset-4 hover:text-accent">
                  How it works
                </Link>
              </div>
            </>
          ) : (
            <p className="mt-5 text-muted">Proof of the latest run is not available.</p>
          )}
        </div>
      </div>
    </section>
  );
}
