import Link from "next/link";
import { CompanyLogo } from "./CompanyLogo";
import { formatPct, formatPrice, formatValue, formatVolume } from "@/lib/format";
import { PIPELINE_NOTE, type IpoSummary, type PastIpoRow, type UpcomingIpo } from "@/lib/e-ipo";

const DATE_FMT = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  return DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}

/** Whole days from today (Asia/Jakarta) until an ISO date; null when past/invalid. */
function daysUntil(iso: string | null): number | null {
  if (!iso) return null;
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Jakarta" }));
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const [y, m, d] = iso.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const diff = Math.round((target - today) / 86_400_000);
  return diff >= 0 ? diff : null;
}

function listingCountdown(iso: string | null): string | null {
  const days = daysUntil(iso);
  if (days == null) return null;
  if (days === 0) return "Listing hari ini";
  if (days === 1) return "Listing besok";
  return `Listing dalam ${days} hari`;
}

function toneClass(value: number | null): string {
  if (value == null) return "text-dim";
  return value >= 0 ? "text-up" : "text-down";
}

function rp(value: number | null): string {
  return value == null ? "—" : `Rp${formatPrice(value)}`;
}

/* ------------------------------------------------------------------ */
/* Summary strip                                                       */
/* ------------------------------------------------------------------ */

export function IpoSummaryStrip({ summary }: { summary: IpoSummary }) {
  const cells: { label: string; value: string; sub: string }[] = [
    {
      label: "Emiten baru 2026",
      value: String(summary.listedCount),
      sub: "listing sejak 1 Jan 2026",
    },
    {
      label: "Total dana terhimpun",
      value: formatValue(summary.totalProceeds),
      sub: "dari penawaran umum 2026",
    },
    {
      label: "IPO terbesar 2026",
      value: summary.largest.ticker,
      sub: `${formatValue(summary.largest.proceeds)} · listing ${fmtDate(summary.largest.listingDate)}`,
    },
    {
      label: "Antrean e-IPO",
      value: String(summary.upcomingCount),
      sub: "emiten bernama di portal e-IPO",
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-px bg-rule xl:grid-cols-4">
      {cells.map((cell) => (
        <div key={cell.label} className="bg-panel px-4 py-3">
          <p className="text-micro font-semibold uppercase tracking-[0.1em] text-dim">{cell.label}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink-hi">{cell.value}</p>
          <p className="mt-0.5 text-[11px] text-ink">{cell.sub}</p>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Upcoming                                                            */
/* ------------------------------------------------------------------ */

function UpcomingCard({ ipo }: { ipo: UpcomingIpo }) {
  const countdown = listingCountdown(ipo.plannedListing);
  const rows: { label: string; value: string }[] = [
    { label: "Book building", value: ipo.bookBuilding ?? "—" },
    { label: "Penawaran umum", value: ipo.offeringPeriod ?? "—" },
    { label: "Rencana listing", value: ipo.plannedListing ? fmtDate(ipo.plannedListing) : "—" },
    {
      label: "Harga",
      value: ipo.finalPrice != null
        ? `${rp(ipo.finalPrice)} · final`
        : ipo.priceRange
          ? `${rp(ipo.priceRange[0])} – ${rp(ipo.priceRange[1])}`
          : "—",
    },
    {
      label: "Saham ditawarkan",
      value: ipo.sharesOffered != null ? `${formatVolume(ipo.sharesOffered)} lembar` : "—",
    },
    {
      label: "Dana ditargetkan",
      value: ipo.proceeds != null ? formatValue(ipo.proceeds) : "—",
    },
    { label: "Penjamin emisi", value: ipo.underwriters.join(" · ") },
  ];
  return (
    <article className="bg-panel px-4 py-4">
      <header className="flex min-w-0 items-start gap-3">
        <CompanyLogo code={ipo.ticker} size="md" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2">
            <strong className="font-display text-lg font-bold tracking-[0.03em] text-ink-hi">{ipo.ticker}</strong>
            <span className="border border-amber/50 px-1.5 py-0.5 text-micro font-bold uppercase tracking-[0.08em] text-amber">
              {ipo.stage}
            </span>
            {countdown && (
              <span className="border border-up/50 px-1.5 py-0.5 text-micro font-bold uppercase tracking-[0.08em] text-up">
                {countdown}
              </span>
            )}
          </p>
          <p className="mt-0.5 break-words text-xs leading-4 text-ink">{ipo.company}</p>
        </div>
      </header>
      <dl className="mt-3 space-y-1.5 text-xs">
        {rows.map((row) => (
          <div key={row.label} className="flex items-baseline gap-2">
            <dt className="w-32 shrink-0 font-semibold tracking-wide text-dim">{row.label}</dt>
            <span aria-hidden="true" className="text-dimmer">|</span>
            <dd className="min-w-0 font-medium tabular-nums text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
      {ipo.sharesNote && <p className="mt-2 text-[11px] leading-4 text-dim">{ipo.sharesNote}</p>}
      {ipo.proceedsNote && <p className="mt-0.5 text-[11px] leading-4 text-dim">Dana: {ipo.proceedsNote}.</p>}
      {ipo.note && <p className="mt-2 border-l-2 border-amber/60 pl-2 text-[11px] leading-4 text-ink">{ipo.note}</p>}
    </article>
  );
}

export function UpcomingIpoBoard({ rows }: { rows: UpcomingIpo[] }) {
  return (
    <div>
      <div className="grid grid-cols-1 gap-px bg-rule xl:grid-cols-2">
        {rows.map((ipo) => (
          <UpcomingCard key={ipo.ticker} ipo={ipo} />
        ))}
      </div>
      <p className="border-t border-rule px-4 py-3 text-[11px] leading-4 text-dim">{PIPELINE_NOTE}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Past IPOs                                                           */
/* ------------------------------------------------------------------ */

export function PastIpoBoard({ rows }: { rows: PastIpoRow[] }) {
  if (rows.length === 0) {
    return <p className="p-4 text-sm leading-relaxed text-dim">Belum ada emiten yang listing pada 2026.</p>;
  }
  return (
    <div className="@container/ipoboard min-w-0 w-full overflow-hidden">
      {/* Mobile / narrow: cards, following StockTable's pattern. */}
      <ol className="divide-y-2 divide-rule-hi/70 @min-[56rem]/ipoboard:hidden">
        {rows.map((ipo, i) => (
          <li key={ipo.ticker} className="px-3 py-4 transition-colors hover:bg-panel-hi sm:px-4">
            <div className="flex min-w-0 items-start gap-2.5">
              <span className="pt-1 text-xs font-bold tabular-nums text-ink">{i + 1}</span>
              <CompanyLogo code={ipo.ticker} size="md" />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-baseline gap-x-2">
                  <Link href={`/asset/${ipo.ticker}`} className="font-display text-base font-bold tracking-[0.035em] text-cyan hover:underline">
                    {ipo.ticker}
                  </Link>
                  <span className="text-[11px] tabular-nums text-dim">{fmtDate(ipo.listingDate)}</span>
                </p>
                <p className="mt-0.5 line-clamp-2 break-words text-[11px] leading-4 text-ink" title={ipo.company}>
                  {ipo.company}
                </p>
                <dl className="mt-2 space-y-1 text-[11px]">
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-20 shrink-0 font-semibold tracking-wide text-dim">IPO / KINI</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium tabular-nums text-ink">
                      {rp(ipo.ipoPrice)} / {rp(ipo.livePrice)}{" "}
                      <span className={`font-semibold ${toneClass(ipo.returnSinceIpoPct)}`}>
                        ({formatPct(ipo.returnSinceIpoPct)})
                      </span>
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-20 shrink-0 font-semibold tracking-wide text-dim">HARI-1</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium tabular-nums text-ink">
                      {formatPct(ipo.firstDayClosePct)}{ipo.firstDayAra ? " · ARA" : ""}
                    </dd>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-20 shrink-0 font-semibold tracking-wide text-dim">DANA</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium tabular-nums text-ink">{formatValue(ipo.proceeds)}</dd>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <dt className="w-20 shrink-0 font-semibold tracking-wide text-dim">PAPAN</dt>
                    <span aria-hidden="true" className="text-dimmer">|</span>
                    <dd className="font-medium text-ink">{ipo.board ?? "—"}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {/* Wide: dense terminal table. */}
      <div className="hidden @min-[56rem]/ipoboard:block">
        <table className="w-full table-fixed text-xs sm:text-sm">
          <thead>
            <tr className="sticky top-0 z-10 bg-panel">
              <th scope="col" className="w-10 border-b border-rule px-2 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">#</th>
              <th scope="col" className="border-b border-rule px-3 py-3 text-left text-micro font-semibold uppercase tracking-[0.08em] text-dim">Emiten</th>
              <th scope="col" className="w-28 border-b border-rule px-3 py-3 text-left text-micro font-semibold uppercase tracking-[0.08em] text-dim">Listing</th>
              <th scope="col" className="w-24 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Harga IPO</th>
              <th scope="col" className="w-24 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Harga kini</th>
              <th scope="col" className="w-24 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Sejak IPO</th>
              <th scope="col" className="w-24 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Hari-1</th>
              <th scope="col" className="w-36 border-b border-rule px-3 py-3 text-right text-micro font-semibold uppercase tracking-[0.08em] text-dim">Dana terhimpun</th>
              <th scope="col" className="w-28 border-b border-rule px-3 py-3 text-left text-micro font-semibold uppercase tracking-[0.08em] text-dim">Papan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((ipo, i) => (
              <tr key={ipo.ticker} className="group border-b-2 border-rule-hi/60 transition-colors hover:bg-panel-hi">
                <td className="px-2 py-3 text-right text-xs font-bold tabular-nums text-ink">{i + 1}</td>
                <td className="min-w-0 px-3 py-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <CompanyLogo code={ipo.ticker} />
                    <span className="flex min-w-0 flex-col gap-1 leading-tight">
                      <Link href={`/asset/${ipo.ticker}`} className="font-bold tracking-wide text-cyan hover:underline">
                        {ipo.ticker}
                      </Link>
                      <span className="truncate text-micro text-ink" title={ipo.company}>{ipo.company}</span>
                      <span className="truncate text-micro text-dim" title={ipo.underwriters.join(", ")}>
                        {ipo.underwriters.join(" · ")}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="px-3 py-3 text-xs tabular-nums text-ink">{fmtDate(ipo.listingDate)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-ink">{rp(ipo.ipoPrice)}</td>
                <td className="px-3 py-3 text-right font-bold tabular-nums text-ink-hi">{rp(ipo.livePrice)}</td>
                <td className={`px-3 py-3 text-right font-semibold tabular-nums ${toneClass(ipo.returnSinceIpoPct)}`}>
                  {formatPct(ipo.returnSinceIpoPct)}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-ink">
                  {formatPct(ipo.firstDayClosePct)}
                  {ipo.firstDayAra && <span className="ml-1 text-micro font-bold uppercase text-up">ARA</span>}
                </td>
                <td className="px-3 py-3 text-right font-bold tabular-nums text-ink-hi">{formatValue(ipo.proceeds)}</td>
                <td className="px-3 py-3 text-xs uppercase tracking-wide text-dim">{ipo.board ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
