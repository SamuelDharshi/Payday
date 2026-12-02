import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function Cta() {
  return (
    <section className="px-8 pt-24 pb-32 text-center sm:px-12">
      <h2 className="h2 mx-auto max-w-[860px]">Ready to pay your team in naira?</h2>
      <Link
        href="/agents/register"
        className="mt-10 inline-flex h-14 items-center gap-2 rounded-xl bg-accent px-7 text-lg font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-0"
      >
        Register an agent
        <ArrowRight size={20} />
      </Link>
    </section>
  );
}
