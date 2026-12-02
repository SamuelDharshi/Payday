import { Logo } from "./Logo";

/** Logo over black for a moment, then the page. CSS only, so it can never block the page. */
export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="flex items-center gap-3 text-ink">
        <Logo size={56} className="text-accent" />
        <span className="text-4xl font-semibold tracking-tight">Payday</span>
      </div>
    </div>
  );
}
