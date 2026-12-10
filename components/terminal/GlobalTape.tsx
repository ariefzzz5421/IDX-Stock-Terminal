import { directionClass, formatPct, formatPrice } from "@/lib/format";
import type { GlobalQuote } from "@/lib/market-data/global-tape";

/** Global market tape (S&P 500, IHSG, Gold, Coal, Oil) above the stock tape. */
export function GlobalTape({ quotes }: { quotes: GlobalQuote[] }) {
  if (!quotes.length) return null;
  const group = (duplicate: boolean) => (
    <div aria-hidden={duplicate || undefined} className="market-tape-group">
      {quotes.map((quote) => (
        <span key={quote.id} className="flex min-w-0 items-center gap-2 bg-panel px-3 py-2">
          <span className={`grid h-7 min-w-7 shrink-0 place-items-center px-1 font-display text-[10px] font-black tracking-wide ${quote.badgeClass}`}>
            {quote.badge}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold text-ink-hi">
              {quote.label} <span className="font-normal text-dim">{quote.sub}</span>
            </span>
            <span className="block truncate text-micro tabular-nums text-ink">
              {formatPrice(quote.price)}{" "}
              <span className={`font-semibold ${directionClass(quote.changePct)}`}>{formatPct(quote.changePct)}</span>
            </span>
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="block border-y border-rule">
      <div className="market-tape-window flex w-full min-w-0 bg-rule" aria-label="Pasar global: S&P 500, IHSG, emas, batu bara, minyak">
        <div className="market-tape-track">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </div>
  );
}
