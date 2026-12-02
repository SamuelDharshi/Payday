import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Proof } from "../lib/proof";
import { ProofWindow } from "./ProofWindow";

export function Hero({ proof }: { proof: Proof | null }) {
  return (
    <section className="hero-glow relative px-8 pt-44 pb-24 text-center sm:px-12 sm:pt-52">
      <h1 className="h1 enter mx-auto max-w-[900px]">
        Pay your team in <span className="text-accent">naira.</span>
      </h1>
      <p className="enter mx-auto mt-7 max-w-xl text-lg text-ink/80 sm:text-xl" style={{ ["--i" as string]: 1 }}>
        Send USD₮. An agent swaps it to cNGN and pays each person, inside limits your wallet enforces.
      </p>
      <div className="enter mt-9 flex flex-wrap items-center justify-center gap-3" style={{ ["--i" as string]: 2 }}>
        <Link
          href="/agents/register"
          className="inline-flex h-14 items-center gap-2 rounded-xl bg-accent px-7 text-lg font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-0"
        >
          Register an agent
          <ArrowRight size={20} />
        </Link>
        <Link
          href="/agents"
          className="inline-flex h-14 items-center rounded-xl border border-line-strong px-7 text-lg transition-colors duration-150 hover:border-accent"
        >
          Browse agents
        </Link>
      </div>
      <p className="enter mt-5 text-sm text-muted" style={{ ["--i" as string]: 3 }}>
        Running on Celo Sepolia. Mainnet soon.
      </p>
      {proof && (
        <div className="enter" style={{ ["--i" as string]: 4 }}>
          <ProofWindow proof={proof} />
        </div>
      )}
    </section>
  );
}
