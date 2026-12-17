import Link from "next/link";
import { CompanyLogo } from "./CompanyLogo";
import { directionClass, formatPct, formatPrice } from "@/lib/format";
import type { TrendingStock } from "@/lib/market-data/trending";
import { FeedUnavailableStrip } from "@/components/terminal/FeedGuard";

export function MarketVolumeTape({ stocks }: { stocks: TrendingStock[]; demo?: boolean }) {
  if (!stocks.length) return <FeedUnavailableStrip label="Tape volume" />;
  // Repeat the entries so one group is always wider than any viewport —
  // otherwise the -50% loop point exposes an empty gap on wide screens.
  const repeats = Math.max(1, Math.ceil(16 / stocks.length));
  const entries = Array.from({ length: repeats }, () => stocks).flat();
  return <div className="block border-y border-rule">
    <div className="market-tape-window flex w-full min-w-0 bg-rule" aria-label="Peringkat volume saham sesi terakhir, bergerak otomatis dari kanan ke kiri">
      <div className="market-tape-track">
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy > 0 || undefined} className="market-tape-group">
            {entries.map((stock, index) => <TapeEntry key={`${stock.code}-${index}`} stock={stock} rank={(index % stocks.length) + 1} duplicate={copy > 0} />)}
          </div>
        ))}
      </div>
    </div>
  </div>;
}

function TapeEntry({ stock, rank, duplicate = false }: { stock: TrendingStock; rank: number; duplicate?: boolean }) {
  return <Link href={`/asset/${stock.code}`} tabIndex={duplicate ? -1 : undefined} aria-label={duplicate ? undefined : `Buka ${stock.code}, peringkat volume ${rank}`} title={stock.name} className="flex min-w-0 items-center gap-2 whitespace-nowrap bg-panel px-3 py-2.5 tabular-nums hover:bg-panel-hi"><span className="shrink-0 font-display text-xs font-bold text-amber">#{rank}</span><CompanyLogo code={stock.code} logoUrl={stock.logoUrl} /><span className="shrink-0 text-xs font-bold tracking-wide text-cyan">{stock.code}</span><span className="shrink-0 text-xs font-bold text-ink-hi">{formatPrice(stock.lastPrice)}</span><span className={`shrink-0 text-micro font-semibold ${directionClass(stock.changes.day)}`}>{formatPct(stock.changes.day)}</span></Link>;
}
