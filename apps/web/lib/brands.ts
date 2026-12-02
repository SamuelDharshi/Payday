export type BrandKey = "celo" | "altana" | "textile" | "usdt" | "cngn";

type Brand = { name: string; src: string; href: string; chip: boolean };

/** Official marks, stored locally in public/brands. `chip` marks single-color glyphs that need a light ground. */
export const BRANDS: Record<BrandKey, Brand> = {
  celo: { name: "Celo", src: "/brands/celo.svg", href: "https://celo.org", chip: true },
  altana: { name: "Altana", src: "/brands/altana.svg", href: "https://altana.network", chip: false },
  textile: { name: "Textile FX", src: "/brands/textile.svg", href: "https://www.textilecredit.com", chip: true },
  usdt: { name: "USD₮", src: "/brands/usdt.png", href: "https://tether.to", chip: false },
  cngn: { name: "cNGN", src: "/brands/cngn.png", href: "https://cngn.co", chip: false },
};
