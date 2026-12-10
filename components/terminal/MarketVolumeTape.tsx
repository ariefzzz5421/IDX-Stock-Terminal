import Link from "next/link";
import { CompanyLogo } from "./CompanyLogo";
import { directionClass, formatPct, formatPrice } from "@/lib/format";
import type { TrendingStock } from "@/lib/market-data/trending";

export function MarketVolumeTape({ stocks }: { stocks: TrendingStock[]; demo?: boolean }) {
  if (!stocks.length) return null;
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
  return <Link href={`/asset/${stock.code}`} tabIndex={duplicate ? -1 : undefined} aria-label={duplicate ? undefined : `Buka ${stock.code}, peringkat volume ${rank}`} className="flex min-w-0 items-center gap-2 bg-panel px-3 py-2 hover:bg-panel-hi"><span className="shrink-0 font-display text-xs font-bold text-amber">#{rank}</span><CompanyLogo code={stock.code} logoUrl={stock.logoUrl} /><span className="min-w-0"><span className="block truncate text-xs font-bold text-cyan">{stock.code} <span className="font-normal text-ink">{stock.name}</span></span><span className="block truncate text-micro tabular-nums text-ink">{formatPrice(stock.lastPrice)} <span className={`font-semibold ${directionClass(stock.dayChangePct)}`}>{formatPct(stock.dayChangePct)}</span></span></span></Link>;
}
