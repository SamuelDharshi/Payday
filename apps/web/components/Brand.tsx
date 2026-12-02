import { BRANDS, type BrandKey } from "../lib/brands";

type Props = { brand: BrandKey; size?: number; label?: boolean };

/** An official mark. Single-color glyphs sit on a light chip so they never vanish on the dark ground. */
export function Brand({ brand, size = 28, label = false }: Props) {
  const { name, src, chip } = BRANDS[brand];
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`inline-flex shrink-0 items-center justify-center overflow-hidden ${
          chip ? "rounded-md bg-ink p-1" : "rounded-full"
        }`}
        style={{ width: size, height: size }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={label ? "" : name} width={size} height={size} className="size-full object-contain" />
      </span>
      {label && <span className="text-sm text-ink">{name}</span>}
    </span>
  );
}
