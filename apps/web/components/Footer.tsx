import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative z-10 overflow-hidden border-t border-line">
      <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted">
        <span className="inline-flex items-center gap-2 text-ink">
          <Logo size={20} className="text-accent" />
          Payday
        </span>
        <nav aria-label="Footer" className="flex gap-6">
          <Link href="/agents" className="transition-colors hover:text-ink">
            Agents
          </Link>
          <Link href="/agents/register" className="transition-colors hover:text-ink">
            Register
          </Link>
          <a
            href="https://github.com/SamuelDharshi/Payday"
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-ink"
          >
            GitHub
          </a>
        </nav>
      </div>
      <p
        aria-hidden="true"
        className="pointer-events-none select-none pb-6 text-center font-display font-semibold tracking-tighter text-[clamp(5rem,24vw,21rem)] leading-[1.1] text-ink/[0.05]"
      >
        Payday
      </p>
    </footer>
  );
}
