import Link from "next/link";
import { GlobalLogo } from "./GlobalLogo";
import { slugForSymbol } from "@/lib/global-assets";
import type { GlobalIndex, GlobalStock } from "@/lib/market-data/global";

/**
 * Presentational pieces for /global. Numbers arrive formatted-ready from
 * lib/market-data/global.ts; everything here is layout. USD figures use the
 * en-US convention of the markets they describe ($5.21T, 7,297.49).
 */

const LEVEL = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatLevel(value: number | null): string {
  return value == null || !Number.isFinite(value) ? "—" : LEVEL.format(value);
}

function formatSigned(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : "−"}${LEVEL.format(Math.abs(value))}`;
}

function formatPct(value: number | null): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${value >= 0 ? "+" : "−"}${LEVEL.format(Math.abs(value))}%`;
}

function formatCap(cap: number): string {
  if (cap >= 1e12) return `$${(cap / 1e12).toFixed(2)}T`;
  if (cap >= 1e9) return `$${(cap / 1e9).toFixed(1)}B`;
  return `$${LEVEL.format(cap)}`;
}

function formatPrice(stock: GlobalStock): string {
  if (stock.price == null) return "—";
  const prefix = stock.currency === "USD" ? "$" : `${stock.currency} `;
  return `${prefix}${LEVEL.format(stock.price)}`;
}

function toneClass(value: number | null): string {
  if (value == null || !Number.isFinite(value) || value === 0) return "text-dim";
  return value > 0 ? "text-up" : "text-down";
}

/* ---------------------------------------------------------------- */

function Sparkline({ points, tone }: { points: number[]; tone: "up" | "down" | "flat" }) {
  if (points.length < 2) return <div className="h-9" aria-hidden="true" />;

  const width = 120;
  const height = 36;
  const pad = 2;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const stepX = (width - pad * 2) / (points.length - 1);
  const coords = points.map(
    (point, i) =>
      [pad + i * stepX, height - pad - ((point - min) / span) * (height - pad * 2)] as const,
  );
  const line = coords.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const color =
    tone === "up" ? "var(--color-up)" : tone === "down" ? "var(--color-down)" : "var(--color-dim)";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="h-9 w-full"
      aria-hidden="true"
    >
      <polygon points={`${pad},${height} ${line} ${width - pad},${height}`} fill={color} opacity={0.12} />
      <polyline
        points={line}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GlobalIndexCard({ index }: { index: GlobalIndex }) {
  const tone = index.changePct == null || index.changePct === 0 ? "flat" : index.changePct > 0 ? "up" : "down";

  return (
    <Link href={`/global/${slugForSymbol(index.symbol) ?? ""}`} className="group flex min-w-0 flex-col gap-2.5 bg-panel px-4 py-3.5 transition-colors hover:bg-panel-hi">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-bold tracking-wide text-ink-hi">
            {index.name}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-micro uppercase tracking-[0.1em] text-dimmer">
            <img
              src={`/flags/${index.flag}.svg`}
              alt=""
              width={18}
              height={12}
              className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover"
            />
            <span className="truncate">
              {index.region} · {index.city}
            </span>
          </p>
        </div>
        <span
          className="inline-flex shrink-0 items-center gap-1.5 pt-0.5 text-micro font-semibold uppercase tracking-wider text-dim"
          title={`Session from local exchange hours in ${index.city} (Mon–Fri); public holidays not applied`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${index.session.open ? "animate-pulse bg-up" : "bg-dimmer"}`}
          />
          {index.session.open ? "Open" : "Closed"}
        </span>
      </div>

      <p className="text-[26px] font-extrabold leading-none tabular-nums text-ink-hi">
        {formatLevel(index.level)}
      </p>

      <p className={`flex flex-wrap items-baseline gap-x-2 text-xs font-semibold tabular-nums ${toneClass(index.changePct)}`}>
        <span aria-hidden="true">{index.changePct == null || index.changePct === 0 ? "■" : index.changePct > 0 ? "▲" : "▼"}</span>
        <span>{formatSigned(index.change)}</span>
        <span className={`border px-1.5 py-0.5 text-[11px] ${tone === "up" ? "border-up/40 bg-up/10" : tone === "down" ? "border-down/40 bg-down/10" : "border-rule bg-panel-hi"}`}>
          {formatPct(index.changePct)}
        </span>
        <span className="font-normal text-dimmer">vs prev close</span>
      </p>

      <div className="mt-auto">
        <Sparkline points={index.spark} tone={tone} />
        <p className="mt-1.5 text-right text-micro uppercase tracking-[0.08em] text-dimmer">
          <span className="tabular-nums">{index.city} {index.session.localTime}</span>
        </p>
      </div>
    </Link>
  );
}

/* ---------------------------------------------------------------- */

function CapBar({ cap, maxCap }: { cap: number; maxCap: number }) {
  const pct = maxCap > 0 ? Math.max(2, (cap / maxCap) * 100) : 0;
  return (
    <span className="mt-1 block h-1 w-full overflow-hidden bg-rule" aria-hidden="true">
      <span className="block h-full bg-amber/80" style={{ width: `${pct}%` }} />
    </span>
  );
}

export function GlobalStockBoard({ rows }: { rows: GlobalStock[] }) {
  if (rows.length === 0) {
    return (
      <p className="p-4 text-sm leading-relaxed text-dim">
        Global quote feed unavailable — the feed returned no market-cap data for the tracked
        universe. Nothing is shown rather than estimated.
      </p>
    );
  }

  const maxCap = rows[0].marketCap;

  return (
    <div className="@container/globalboard min-w-0 w-full overflow-hidden">
      {/* Mobile / narrow: cards, following StockTable's pattern. */}
      <ol className="divide-y-2 divide-rule-hi/70 @min-[48rem]/globalboard:hidden">
        {rows.map((stock, i) => (
          <li key={stock.ticker} className="group px-3 py-4 transition-colors hover:bg-panel-hi sm:px-4">
            <div className="grid min-w-0 grid-cols-[1.1rem_2.25rem_minmax(0,1fr)_auto] items-start gap-x-2.5">
              <span className="pt-1 text-xs font-bold tabular-nums text-ink">{i + 1}</span>
              <span className="mt-0.5 shrink-0">
                <GlobalLogo code={stock.ticker} logoUrl={stock.logoUrl} size="md" />
              </span>
              <div className="min-w-0">
                <Link href={`/global/${slugForSymbol(stock.ticker) ?? ""}`} className="font-display text-base font-bold tracking-[0.035em] text-ink-hi hover:text-amber">
                  {stock.ticker}
                </Link>
                <p className="mt-0.5 line-clamp-2 break-words text-[11px] leading-4 text-ink" title={stock.name}>
                  {stock.name}
                </p>
                <dl className="mt-2 space-y-1 text-[11px]">
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-12 shrink-0 font-semibold tracking-wide text-dim">MCAP</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium tabular-nums text-ink">{formatCap(stock.marketCap)}</dd>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-12 shrink-0 font-semibold tracking-wide text-dim">EXCH</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium text-ink">{stock.exchange}</dd>
                  </div>
                </dl>
                <CapBar cap={stock.marketCap} maxCap={maxCap} />
              </div>
              <span className="ml-1 flex shrink-0 flex-col items-end gap-1 pt-0.5 text-right tabular-nums">
                <span className="whitespace-nowrap text-lg font-extrabold leading-6 text-ink-hi">
                  {formatPrice(stock)}
                </span>
                <span className={`whitespace-nowrap text-[11px] font-semibold leading-4 ${toneClass(stock.changePct)}`}>
                  {formatPct(stock.changePct)}
                </span>
              </span>
            </div>
          </li>
        ))}
      </ol>

      {/* Wide: dense terminal table. */}
      <div className="hidden @min-[48rem]/globalboard:block">
        <table className="w-full table-fixed text-xs sm:text-sm">
          <thead>
            <tr className="sticky top-0 z-10 bg-panel">
              <th scope="col" className="w-10 border-b border-rule px-2 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">#</th>
              <th scope="col" className="border-b border-rule px-3 py-3 text-left text-micro font-semibold uppercase tracking-[0.08em] text-dim">Company</th>
              <th scope="col" className="w-28 border-b border-rule px-3 py-3 text-left text-micro font-semibold uppercase tracking-[0.08em] text-dim">Exchange</th>
              <th scope="col" className="w-28 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Price</th>
              <th scope="col" className="w-24 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Change %</th>
              <th scope="col" className="w-44 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Market cap</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((stock, i) => (
              <tr key={stock.ticker} className="group border-b-2 border-rule-hi/60 transition-colors hover:bg-panel-hi">
                <td className="px-2 py-3 text-right text-xs font-bold tabular-nums text-ink">{i + 1}</td>
                <td className="min-w-0 px-3 py-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <GlobalLogo code={stock.ticker} logoUrl={stock.logoUrl} />
                    <span className="flex min-w-0 flex-col gap-1 leading-tight">
                      <Link href={`/global/${slugForSymbol(stock.ticker) ?? ""}`} className="flex flex-wrap items-center gap-1.5 font-bold tracking-wide text-ink-hi hover:text-amber">
                        {stock.ticker}
                      </Link>
                      <span className="truncate text-micro text-ink" title={stock.name}>{stock.name}</span>
                    </span>
                  </span>
                </td>
                <td className="px-3 py-3 text-xs uppercase tracking-wide text-dim">{stock.exchange}</td>
                <td className="px-3 py-3 text-right font-bold tabular-nums text-ink-hi">{formatPrice(stock)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${toneClass(stock.changePct)}`}>
                  {formatPct(stock.changePct)}
                </td>
                <td className="px-3 py-3 text-right">
                  <span className="text-sm font-bold tabular-nums text-ink-hi">{formatCap(stock.marketCap)}</span>
                  <CapBar cap={stock.marketCap} maxCap={maxCap} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
