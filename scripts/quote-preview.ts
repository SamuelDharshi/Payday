// Indicative USDT -> cNGN quote from Textile (mainnet, read-only). Usage: pnpm quote 5 150
import { formatUnits, parseUnits } from "viem";
import { NETWORKS, previewQuote } from "../packages/core/src";

const { chain, tokens } = NETWORKS.mainnet;
const sizes = process.argv.length > 2 ? process.argv.slice(2) : ["5", "150"];

for (const size of sizes) {
  const quote = await previewQuote({
    chainId: chain.id,
    sellToken: tokens.USDT!,
    buyToken: tokens.cNGN!,
    sellAmount: parseUnits(size, 6),
  });
  if (quote.status === "no_quote") {
    console.log(`${size} USDT: no quote`);
    continue;
  }
  const naira = Number(formatUnits(quote.buyAmount, 6));
  console.log(
    `${size} USDT -> ${naira.toFixed(2)} cNGN (${(naira / Number(size)).toFixed(2)} per USDT, ` +
      `taker pays ${formatUnits(quote.takerPays, 6)}) at ${new Date().toISOString()}`,
  );
}
