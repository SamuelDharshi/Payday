import "server-only";
import { NETWORKS, previewQuote } from "@payday/core";
import { formatUnits, parseUnits } from "viem";

export type LiveQuote = { sell: string; buy: string; rate: string; fee: string; at: number };

let cache: { at: number; quote: LiveQuote | null } | undefined;
const TTL_MS = 60_000;
const SELL = "5"; // Textile quotes small sizes reliably; larger ones can return no quote.

const fmt = (value: string, digits = 2) =>
  Number(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Textile's indicative USD₮ to cNGN price on mainnet. Read-only, reserves nothing. Null when unavailable. */
export async function getQuote(): Promise<LiveQuote | null> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.quote;
  const { chain, tokens } = NETWORKS.mainnet;
  let quote: LiveQuote | null = null;
  try {
    const result = await Promise.race([
      previewQuote({ chainId: chain.id, sellToken: tokens.USDT!, buyToken: tokens.cNGN!, sellAmount: parseUnits(SELL, 6) }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("quote timeout")), 20_000)),
    ]);
    if (result.status === "preview") {
      const buy = formatUnits(result.buyAmount, 6);
      quote = {
        sell: fmt(SELL, 0),
        buy: fmt(buy),
        rate: fmt(String(Number(buy) / Number(SELL))),
        fee: fmt(formatUnits(result.feeAmount, 6), 2),
        at: Date.now(),
      };
    }
  } catch (error) {
    console.error("quote: preview failed", error);
  }
  cache = { at: Date.now(), quote };
  return quote;
}
