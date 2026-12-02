"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const LINKS = [
  { href: "/agents", label: "Agents" },
  { href: "/agents/register", label: "Register" },
  { href: "https://github.com/SamuelDharshi/Payday", label: "GitHub", external: true },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const threshold = () => (pathname === "/" ? window.innerHeight * 0.6 : 24);
    const onScroll = () => setScrolled(window.scrollY > threshold());
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex justify-center px-4 transition-all duration-300 ease-out ${
        scrolled ? "pt-3" : "pt-5"
      }`}
    >
      <nav
        aria-label="Main"
        className={`relative flex w-full max-w-[1100px] items-center justify-between rounded-2xl border px-4 py-2.5 transition-all duration-300 ease-out ${
          scrolled || open
            ? "border-line-strong bg-bg/70 shadow-[0_8px_30px_rgb(0_0_0/0.35)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <Link href="/" className="flex items-center gap-2 text-ink" aria-label="Payday home">
          <Logo className="text-accent" />
          <span className="text-lg font-semibold tracking-tight">Payday</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  aria-current={active ? "page" : undefined}
                  className={`rounded-lg px-3 py-2 text-sm transition-colors duration-150 hover:text-ink ${
                    active ? "text-ink" : "text-muted"
                  }`}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
          <li className="ml-2">
            <Link
              href="/agents/register"
              className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-accent-ink transition-transform duration-150 hover:-translate-y-px active:translate-y-0"
            >
              Register an agent
            </Link>
          </li>
        </ul>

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
            className="absolute inset-x-0 top-full mt-2 flex flex-col gap-1 rounded-2xl border border-line-strong bg-bg/90 p-3 backdrop-blur-xl md:hidden"
          >
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                  className="flex h-12 items-center rounded-lg px-3 text-ink hover:bg-surface"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/agents/register"
                className="mt-1 flex h-12 items-center justify-center rounded-lg bg-accent font-medium text-accent-ink"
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
