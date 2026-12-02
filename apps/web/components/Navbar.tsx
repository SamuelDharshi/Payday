"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/#features", label: "Features" },
  { href: "/#protection", label: "Protection" },
  { href: "/agents", label: "Agents" },
  { href: "/#faq", label: "FAQ" },
];

/** A floating dark bar, centered, always on screen. */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="fixed inset-x-0 top-[34px] z-50 flex justify-center px-8 sm:top-[40px]">
      <nav
        aria-label="Main"
        className="relative flex w-full max-w-[800px] items-center justify-between rounded-2xl border border-line-strong bg-bg/80 py-2 pr-2 pl-4 shadow-[0_10px_40px_rgb(0_0_0/0.45)] backdrop-blur-xl"
      >
        <Link href="/" className="flex items-center gap-2.5 text-ink" aria-label="Payday home">
          <Logo size={30} className="text-accent" />
          <span className="text-xl font-semibold tracking-tight">Payday</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="rounded-lg px-3 py-2 text-[15px] text-ink/80 transition-colors duration-150 hover:text-ink"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/agents/register"
          className="hidden h-11 items-center rounded-xl bg-accent px-5 text-[15px] font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-0 md:inline-flex"
        >
          Register an agent
        </Link>

        <button
          type="button"
          className="inline-flex size-11 items-center justify-center rounded-lg text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        {open && (
          <ul
            id="mobile-menu"
            className="absolute inset-x-0 top-full mt-2 flex flex-col gap-1 rounded-2xl border border-line-strong bg-bg/95 p-3 backdrop-blur-xl md:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex h-12 items-center rounded-lg px-3 text-ink hover:bg-surface">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/agents/register"
                className="mt-1 flex h-12 items-center justify-center rounded-xl bg-accent font-medium text-accent-ink"
              >
                Register an agent
              </Link>
            </li>
          </ul>
        )}
      </nav>
    </header>
  );
}
