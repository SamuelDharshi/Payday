import { z } from "zod";
import type { Address } from "viem";
import { TEXTILE_API_BASE } from "./config";

const atomic = z
  .string()
  .regex(/^\d+$/)
  .transform((v) => BigInt(v));

const previewResponse = z.object({
  data: z.discriminatedUnion("status", [
    z.object({
      status: z.literal("preview"),
      sellAmount: atomic,
      buyAmount: atomic,
      feeAmount: atomic,
      takerPays: atomic,
      availableSellAmount: atomic.optional(),
    }),
    z.object({ status: z.literal("no_quote"), availableSellAmount: atomic.optional() }),
  ]),
});

export type PreviewRequest = {
  chainId: number;
  sellToken: Address;
  buyToken: Address;
  sellAmount: bigint;
};

export function parsePreview(body: unknown) {
  return previewResponse.parse(body).data;
}

/** Indicative only: reserves nothing and needs no key or taker. */
export async function previewQuote(request: PreviewRequest, baseUrl: string = TEXTILE_API_BASE) {
  const response = await fetch(`${baseUrl}/rfq/preview`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...request, sellAmount: request.sellAmount.toString() }),
    signal: AbortSignal.timeout(75_000),
  });
  if (!response.ok) throw new Error(`Textile preview failed: HTTP ${response.status} ${await response.text()}`);
  return parsePreview(await response.json());
}
