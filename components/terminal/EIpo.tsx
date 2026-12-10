import Link from "next/link";
import { CompanyLogo } from "./CompanyLogo";
import { formatPrice, formatValue } from "@/lib/format";
import {
  PAST_IPOS_ALL,
  PIPELINE_NOTE,
  YEAR_SUMMARIES,
  getUpcomingHighlight,
  jakartaTodayIso,
  type UpcomingHighlight,
  type UpcomingIpo,
  type YearSummary,
} from "@/lib/e-ipo";

const DATE_FMT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});
const SHARES_FMT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const PCT_FMT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

export function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}

export function fmtShares(shares: number | null): string {
  if (shares == null) return "—";
  if (shares >= 1e9) return `${SHARES_FMT.format(shares / 1e9)} M`;
  if (shares >= 1e6) return `${SHARES_FMT.format(shares / 1e6)} jt`;
  return SHARES_FMT.format(shares);
}

export function fmtProceeds(value: number | null): string {
  return value == null ? "—" : formatValue(value);
}

export function fmtPctCapital(value: number | null): string {
  return value == null ? "—" : `${PCT_FMT.format(value)}%`;
}

function daysUntil(iso: string): number {
  const now = new Date();
  const jakartaToday = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const today = Date.UTC(jakartaToday.getFullYear(), jakartaToday.getMonth(), jakartaToday.getDate());
  const [y, m, d] = iso.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - today) / 86_400_000);
}

/* ------------------------------------------------------------------ */
/* Summary strip (2020–2026)                                           */
/* ------------------------------------------------------------------ */

export function IpoSummaryStrip() {
  const totalCount = PAST_IPOS_ALL.length;
  const totalProceeds = YEAR_SUMMARIES.reduce((sum, y) => sum + (y.totalProceeds ?? 0), 0);
  const busiest = YEAR_SUMMARIES.reduce<YearSummary | null>(
    (best, y) => (best == null || y.count > best.count ? y : best),
    null,
  );
  const largest = PAST_IPOS_ALL.reduce<(typeof PAST_IPOS_ALL)[number] | null>(
    (best, ipo) => (best == null || (ipo.proceeds ?? 0) > (best.proceeds ?? 0) ? ipo : best),
    null,
  );

  const stats: { label: string; value: string; sub: string }[] = [
    {
      label: "IPO sejak 2020",
      value: String(totalCount),
      sub: "Jumlah per tahun cocok dengan catatan resmi BEI",
    },
    {
      label: "Total dana terhimpun 2021–2026",
      value: fmtProceeds(totalProceeds),
      sub: "Total 2020 tidak dihitung — data dana per emiten belum terverifikasi",
    },
    {
      label: "Tahun tersibuk",
      value: busiest ? `${busiest.year} · ${busiest.count} IPO` : "—",
      sub: busiest ? `Total dana ${fmtProceeds(busiest.totalProceeds)}` : "",
    },
    {
      label: "IPO terbesar sejak 2020",
      value: largest ? `${largest.ticker} · ${fmtProceeds(largest.proceeds)}` : "—",
      sub: largest ? `${largest.company} · listing ${fmtDate(largest.listingDate)}` : "",
    },
  ];

  // One topic per row, top to bottom — label left, big value right, sub below.
  return (
    <div className="flex flex-col">
      {stats.map((stat, index) => (
        <div
          key={stat.label}
          className={`group flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-panel-hi ${index > 0 ? "border-t border-rule/60" : ""}`}
        >
          <span
            aria-hidden="true"
            className="h-9 w-1 shrink-0 bg-gradient-to-b from-amber via-rose-400 to-cyan-400 opacity-80 transition-opacity group-hover:opacity-100"
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">{stat.label}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink">{stat.sub}</p>
          </div>
          <p className="shrink-0 text-right font-display text-[21px] font-bold leading-tight tabular-nums text-ink-hi sm:text-2xl">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Yearly summary table                                                */
/* ------------------------------------------------------------------ */

export function YearlySummaryTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-panel-hi text-left">
            {["Tahun", "Jumlah IPO", "Total Dana Terhimpun", "IPO Terbesar", "Dana Terbesar"].map((h, i) => (
              <th key={h} className={`whitespace-nowrap px-4 py-2.5 font-display text-micro font-bold uppercase tracking-[0.12em] text-amber ${i >= 1 ? "text-right" : ""} ${i === 3 ? "text-left" : ""} ${i === 4 ? "hidden md:table-cell" : ""}`}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {YEAR_SUMMARIES.map((summary) => (
            <tr key={summary.year} className="border-b border-rule/60 last:border-0 hover:bg-panel-hi">
              <td className="whitespace-nowrap px-4 py-2.5 font-display font-bold tabular-nums">
                <Link href={`/e-ipo/${summary.year}`} className="text-cyan hover:underline">{summary.year}</Link>
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-ink">{summary.count} emiten</td>
              <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-ink">{fmtProceeds(summary.totalProceeds)}</td>
              <td className="whitespace-nowrap px-4 py-2.5">
                {summary.largestTicker ? (
                  <Link href={`/e-ipo/${summary.largestTicker}`} className="font-display font-bold tracking-wide text-cyan hover:underline">
                    {summary.largestTicker}
                  </Link>
                ) : (
                  "—"
                )}
              </td>
              <td className="hidden whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-ink md:table-cell">{fmtProceeds(summary.largestProceeds)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Upcoming IPO cards                                                  */
/* ------------------------------------------------------------------ */

/** Pulsing live dot used by the highlight banner. */
function LiveDot() {
  return (
    <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-amber" />
    </span>
  );
}

export function HighlightBanner({ highlight }: { highlight: UpcomingHighlight }) {
  return (
    <p className="flex items-center gap-2 bg-amber/15 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.08em] text-amber">
      <LiveDot />
      {highlight.label}
    </p>
  );
}

function UpcomingCard({ ipo, highlight }: { ipo: UpcomingIpo; highlight: UpcomingHighlight | null }) {
  const listingIn = ipo.listingDate ? daysUntil(ipo.listingDate) : null;
  return (
    <article
      className={`flex flex-col border-b border-rule/60 px-4 py-4 last:border-0 sm:border-b-0 sm:odd:border-r lg:border-b-0 lg:[&:not(:last-child)]:border-r ${
        highlight ? "bg-amber/[0.05] shadow-[inset_0_0_0_1px] shadow-amber/50" : ""
      }`}
    >
      {highlight ? (
        <div className="-mx-4 -mt-4 mb-3">
          <HighlightBanner highlight={highlight} />
        </div>
      ) : null}
      <div className="flex items-start gap-3">
        <CompanyLogo code={ipo.ticker} size="md" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <Link href={`/e-ipo/${ipo.ticker}`} className="font-display text-xl font-bold tracking-wide text-cyan hover:underline">
              {ipo.ticker}
            </Link>
            <span className="bg-amber/15 px-1.5 py-0.5 text-micro font-bold uppercase tracking-[0.08em] text-amber">
              {ipo.stageLabel}
            </span>
          </p>
          <p className="mt-0.5 truncate text-xs text-dim" title={ipo.company}>{ipo.company}</p>
        </div>
        {listingIn != null && listingIn >= 0 ? (
          <div className="shrink-0 text-right">
            <p className="font-display text-xl font-bold tabular-nums text-ink-hi">{listingIn === 0 ? "Hari ini" : `${listingIn} hari`}</p>
            <p className="text-micro uppercase tracking-[0.08em] text-dim">{listingIn === 0 ? "listing" : "menuju listing"}</p>
          </div>
        ) : null}
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Harga penawaran</dt>
          <dd className="mt-0.5 font-bold tabular-nums text-ink-hi">
            {ipo.finalPrice != null
              ? `${formatPrice(ipo.finalPrice)} (final)`
              : ipo.priceRange
                ? `${formatPrice(ipo.priceRange[0])} – ${formatPrice(ipo.priceRange[1])}`
                : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Saham ditawarkan</dt>
          <dd className="mt-0.5 tabular-nums text-ink">
            {fmtShares(ipo.maxShares)} <span className="text-dim">({fmtPctCapital(ipo.pctCapital)})</span>
          </dd>
        </div>
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Target dana</dt>
          <dd className="mt-0.5 tabular-nums text-ink">{fmtProceeds(ipo.maxProceeds)}</dd>
        </div>
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Listing</dt>
          <dd className="mt-0.5 tabular-nums text-ink">{fmtDate(ipo.listingDate)}</dd>
        </div>
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Book building</dt>
          <dd className="mt-0.5 tabular-nums text-ink">{ipo.bookBuilding ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-micro uppercase tracking-[0.08em] text-dim">Masa penawaran</dt>
          <dd className="mt-0.5 tabular-nums text-ink">{ipo.offeringPeriod ?? "—"}</dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] leading-relaxed text-dim">
        Penjamin emisi: <span className="text-ink">{ipo.underwriters.join(" · ")}</span>
        {ipo.warrants ? <><br />{ipo.warrants}</> : null}
      </p>
      {ipo.note ? <p className="mt-2 border-l-2 border-amber bg-amber/10 px-2.5 py-2 text-[11px] leading-relaxed text-ink">{ipo.note}</p> : null}
      <p className="mt-3">
        <Link href={`/e-ipo/${ipo.ticker}`} className="text-xs font-bold text-cyan hover:underline">
          Lihat breakdown prospektus →
        </Link>
      </p>
    </article>
  );
}

/** IPOs in a live phase right now (book building / offering / awaiting listing). */
export function liveIpos(ipos: UpcomingIpo[]): { ipo: UpcomingIpo; highlight: UpcomingHighlight }[] {
  const today = jakartaTodayIso();
  return ipos.flatMap((ipo) => {
    const highlight = getUpcomingHighlight(ipo, today);
    return highlight ? [{ ipo, highlight }] : [];
  });
}

export function LiveIpoBoard({ ipos }: { ipos: UpcomingIpo[] }) {
  const live = liveIpos(ipos);
  if (live.length === 0) return null;
  return (
    <div className="grid sm:grid-cols-2">
      {live.map(({ ipo, highlight }) => (
        <UpcomingCard key={ipo.ticker} ipo={ipo} highlight={highlight} />
      ))}
    </div>
  );
}

export function UpcomingIpoBoard({ ipos }: { ipos: UpcomingIpo[] }) {
  const today = jakartaTodayIso();
  // Live IPOs get their own panel at the top; listed ones disappear entirely.
  const rest = ipos.filter(
    (ipo) => getUpcomingHighlight(ipo, today) == null && !(ipo.listingDate && today > ipo.listingDate),
  );
  return (
    <div>
      {rest.length > 0 ? (
        <div className="grid sm:grid-cols-2">
          {rest.map((ipo) => (
            <UpcomingCard key={ipo.ticker} ipo={ipo} highlight={null} />
          ))}
        </div>
      ) : null}
      <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-dim">{PIPELINE_NOTE}</p>
    </div>
  );
}
