import { getQuote } from "../lib/quote";

/** Textile's live indicative price. Streams in after the page, so a slow API never holds it up. */
export async function QuotePanel() {
  const quote = await getQuote();
  return (
    <div className="panel-inset mt-auto p-5">
      <span className="label">USD₮ to cNGN</span>
      {quote ? (
        <>
          <p className="tabular mt-3 text-3xl tracking-tight">
            {quote.sell} <span className="text-muted">→</span> {quote.buy}
          </p>
          <dl className="mt-5 grid gap-2.5 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Rate</dt>
              <dd className="tabular">1 USD₮ = {quote.rate} cNGN</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Fee</dt>
              <dd className="tabular">{quote.fee} USD₮</dd>
            </div>
          </dl>
          <p className="label mt-3">Indicative price on Celo mainnet</p>
        </>
      ) : (
        <p className="mt-3 text-muted">No quote right now.</p>
      )}
    </div>
  );
}

export function QuoteFallback() {
  return (
    <div className="panel-inset mt-auto p-5">
      <span className="label">USD₮ to cNGN</span>
      <p className="mt-3 text-muted">Fetching the live rate…</p>
    </div>
  );
}
