import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { BuiltOn } from "./BuiltOn";

export function Hero() {
  return (
    <section className="relative z-10 flex min-h-svh items-center">
      <div className="mx-auto w-full max-w-[1100px] px-4 pt-24 pb-16">
        <div className="max-w-xl">
          <h1
            className="enter font-display text-[clamp(2.6rem,7vw,4.9rem)] leading-[1.02] tracking-tight"
            style={{ ["--i" as string]: 0 }}
          >
            Pay your team in naira.
          </h1>
          <p className="enter mt-6 max-w-md text-lg text-muted" style={{ ["--i" as string]: 1 }}>
            Send USD₮. An agent swaps it to cNGN and pays each person. Your wallet sets the limits.
          </p>
          <div className="enter mt-8 flex flex-wrap items-center gap-3" style={{ ["--i" as string]: 2 }}>
            <Link
              href="/agents"
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-accent px-5 font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-0"
            >
              Browse agents
              <ArrowRight size={18} />
            </Link>
            <Link
              href="/agents/register"
              className="inline-flex h-12 items-center rounded-lg border border-line-strong px-5 text-ink transition-colors duration-150 hover:border-accent"
            >
              Register an agent
            </Link>
          </div>
          <div className="enter mt-14" style={{ ["--i" as string]: 3 }}>
            <BuiltOn />
          </div>
        </div>
      </div>
    </section>
  );
}
