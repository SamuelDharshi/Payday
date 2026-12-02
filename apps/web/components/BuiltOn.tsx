import { BRANDS, type BrandKey } from "../lib/brands";
import { Brand } from "./Brand";

const ROW: BrandKey[] = ["celo", "altana", "textile"];

/** Marks of the technology Payday actually uses. Quiet at rest, full color on hover. */
export function BuiltOn() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <span className="text-sm text-muted">Built on</span>
      {ROW.map((key) => (
        <a
          key={key}
          href={BRANDS[key].href}
          target="_blank"
          rel="noreferrer"
          aria-label={BRANDS[key].name}
          className="mark-link inline-flex items-center"
        >
          <Brand brand={key} size={30} label />
        </a>
      ))}
    </div>
  );
}
