import { BRANDS, type BrandKey } from "../lib/brands";
import { Brand } from "./Brand";

const ROW: BrandKey[] = ["celo", "altana", "textile", "usdt", "cngn"];

/** Marks of what Payday actually uses. Quiet at rest, full color on hover. */
export function BuiltOnStrip() {
  return (
    <section className="px-8 py-16 sm:px-12" aria-label="Built on">
      <p className="text-center text-lg font-medium">Built on</p>
      <ul className="mx-auto mt-8 grid max-w-[1130px] grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ROW.map((key) => (
          <li key={key}>
            <a
              href={BRANDS[key].href}
              target="_blank"
              rel="noreferrer"
              className="mark-link flex h-20 items-center justify-center gap-3 rounded-2xl border border-line bg-surface"
            >
              <Brand brand={key} size={32} label />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
