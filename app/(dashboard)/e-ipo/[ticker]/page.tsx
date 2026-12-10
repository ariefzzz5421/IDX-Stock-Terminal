import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { CompanyLogo } from "@/components/terminal/CompanyLogo";
import { ProceedsDonut } from "@/components/terminal/ProceedsDonut";
import { IpoPerfChart } from "@/components/terminal/IpoPerfChart";
import { fmtDate, fmtPctCapital, fmtProceeds, fmtShares } from "@/components/terminal/EIpo";
import { ArrowLeft, Download, FileText } from "lucide-react";
import {
  COMPANY_SUMMARIES,
  OFFERING_DETAILS,
  PROSPECTUS_DOCS,
  YEAR_SOURCES,
  YEAR_SUMMARIES,
  findPastIpo,
  findUpcomingIpo,
  getBulkLivePrices,
  getIpoPerformance,
  getPastIpoRows,
  getUpcomingHighlight,
  jakartaTodayIso,
  type OfferingDetail,
  type PastIpo,
  type PastIpoRow,
  type UpcomingIpo,
} from "@/lib/e-ipo";
import { EIpoBoard } from "@/components/terminal/EIpoBoard";
import { HighlightBanner } from "@/components/terminal/EIpo";
import { getCompanyCatalogEntry } from "@/lib/company-catalog";
import { companySummaryId } from "@/lib/company-summary-id";
import { formatPct, formatPrice, formatValue } from "@/lib/format";

export const dynamic = "force-dynamic";

type DetailPageProps = { params: Promise<{ ticker: string }> };

export async function generateMetadata(props: DetailPageProps): Promise<Metadata> {
  const { ticker } = await props.params;
  return { title: `${ticker.toUpperCase()} — E-IPO — IDX Terminal` };
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-rule/50 px-4 py-2.5 last:border-0 sm:border-b-0">
      <dt className="text-micro uppercase tracking-[0.08em] text-dim">{label}</dt>
      <dd className="mt-0.5 text-sm tabular-nums text-ink">{children}</dd>
    </div>
  );
}

function OfferingFields({ detail, children }: { detail: OfferingDetail | null; children?: React.ReactNode }) {
  return (
    <dl className="grid sm:grid-cols-2 lg:grid-cols-3">
      {children}
      {detail ? (
        <>
          <Field label="% modal pasca-IPO">{fmtPctCapital(detail.pctCapital)}</Field>
          <Field label="Saham baru">{fmtShares(detail.newShares)}</Field>
          <Field label="Saham divestasi">{detail.divestmentShares != null ? fmtShares(detail.divestmentShares) : "—"}</Field>
          <Field label="Nilai nominal">{formatPrice(detail.nominal)}</Field>
          <Field label="Kisaran book building">
            {detail.priceRange ? `${formatPrice(detail.priceRange[0])} – ${formatPrice(detail.priceRange[1])}` : "—"}
          </Field>
          <Field label="Tanggal efektif">{detail.effectiveLabel ?? "—"}</Field>
          <Field label="Masa penawaran">{detail.offeringLabel ?? "—"}</Field>
          <Field label="Waran">{detail.warrants ?? "—"}</Field>
        </>
      ) : null}
    </dl>
  );
}

function SourcesPanel({ sources, ticker }: { sources: string[]; ticker?: string }) {
  const docs = ticker ? PROSPECTUS_DOCS[ticker] : undefined;
  return (
    <Panel title="Dokumen & Sumber" meta={docs ? "PDF resmi e-ipo.co.id" : undefined} bodyClassName="px-4 py-3">
      {docs ? (
        <div className="mb-3 flex flex-col gap-2">
          {docs.map((doc) => (
            <a
              key={doc.href}
              href={doc.href}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="flex items-center gap-3 border border-rule bg-panel-hi px-3 py-2.5 transition-colors hover:border-amber"
            >
              <FileText aria-hidden="true" className="h-5 w-5 shrink-0 text-amber" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink-hi">{doc.label}</span>
                <span className="block text-[11px] text-dim">PDF · e-ipo.co.id</span>
              </span>
              <Download aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan" />
            </a>
          ))}
        </div>
      ) : null}
      <ul className="flex flex-col gap-1">
        {sources.map((source) => (
          <li key={source} className="text-xs leading-relaxed text-dim">· {source}</li>
        ))}
      </ul>
    </Panel>
  );
}

function UsesPanel({ detail }: { detail: OfferingDetail }) {
  return (
    <Panel title="Penggunaan dana hasil IPO" meta="Ringkasan prospektus" bodyClassName="">
      <ProceedsDonut uses={detail.uses} />
      {detail.usesNote ? (
        <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-dim">{detail.usesNote}</p>
      ) : null}
    </Panel>
  );
}

async function PastDetail({ ipo }: { ipo: PastIpo }) {
  const code = ipo.ticker;
  const detail = OFFERING_DETAILS[code] ?? null;
  const catalog = getCompanyCatalogEntry(code);
  const summary =
    COMPANY_SUMMARIES[code] ??
    companySummaryId({
      name: ipo.company,
      code,
      sector: catalog?.sector ?? null,
      marketCap: catalog?.marketCap ?? null,
      isListed: true,
    });
  const [prices, performance] = await Promise.all([
    getBulkLivePrices([code]),
    getIpoPerformance(code, ipo.listingDate),
  ]);
  const livePrice = prices.get(code) ?? null;
  const returnSinceIpo =
    livePrice != null && ipo.ipoPrice != null && ipo.ipoPrice > 0 ? (livePrice / ipo.ipoPrice - 1) * 100 : null;
  const year = Number(ipo.listingDate.slice(0, 4));

  const perfStats: { label: string; value: string; tone?: string }[] = [
    { label: "Harga IPO", value: formatPrice(ipo.ipoPrice) },
    { label: "Harga kini", value: formatPrice(livePrice) },
    { label: "Tertinggi sejak IPO", value: formatPrice(performance.high) },
    { label: "Terendah sejak IPO", value: formatPrice(performance.low) },
    {
      label: "Return sejak IPO",
      value: formatPct(returnSinceIpo),
      tone: returnSinceIpo == null || returnSinceIpo === 0 ? undefined : returnSinceIpo > 0 ? "text-up" : "text-down",
    },
    {
      label: "Market cap",
      // Live price × sourced total listed shares when the prospectus/BEI
      // states the total; otherwise the catalog's reference figure.
      value:
        detail?.totalShares != null && livePrice != null
          ? formatValue(detail.totalShares * livePrice)
          : catalog?.marketCap != null
            ? formatValue(catalog.marketCap)
            : "—",
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel title={`${code} — ${ipo.company}`} meta={`IPO · listing ${fmtDate(ipo.listingDate)}`} bodyClassName="px-4 py-4">
        <Link href="/e-ipo" aria-label="Kembali ke E-IPO" className="mb-3 inline-flex items-center gap-1.5 border border-rule bg-panel-hi px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:border-amber hover:text-amber">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> Kembali
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <CompanyLogo code={code} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-xs text-dim">
              <span className="bg-panel-hi px-1.5 py-0.5 font-bold uppercase tracking-[0.08em]">IPO {year}</span>
              {catalog?.sector ? <span className="bg-panel-hi px-1.5 py-0.5 font-bold uppercase tracking-[0.08em]">{catalog.sector}</span> : null}
            </p>
          </div>
          <div className="text-right">
            <p className="text-micro uppercase tracking-[0.1em] text-dim">Harga kini</p>
            <p className="font-display text-3xl font-bold tabular-nums text-ink-hi">{formatPrice(livePrice)}</p>
            <p className={`text-sm font-bold tabular-nums ${returnSinceIpo == null || returnSinceIpo === 0 ? "text-dim" : returnSinceIpo > 0 ? "text-up" : "text-down"}`}>
              {formatPct(returnSinceIpo)} <span className="font-normal text-dim">sejak IPO</span>
            </p>
          </div>
        </div>
      </Panel>

      <Panel title="Tentang perusahaan" bodyClassName="px-4 py-4">
        <p className="max-w-4xl text-sm leading-relaxed text-ink">{summary}</p>
      </Panel>

      <Panel title="Penawaran (IPO)" bodyClassName="">
        <OfferingFields detail={detail}>
          <Field label="Tanggal listing">{fmtDate(ipo.listingDate)}</Field>
          <Field label="Harga IPO">{formatPrice(ipo.ipoPrice)}</Field>
          <Field label="Saham ditawarkan">{fmtShares(ipo.sharesOffered)}</Field>
          <Field label="Dana terhimpun (gross)">{fmtProceeds(ipo.proceeds)}</Field>
          <Field label="Penjamin emisi">{ipo.underwriters.length ? ipo.underwriters.join(" · ") : "—"}</Field>
          <Field label="Penutupan hari pertama">
            {ipo.firstDayClosePct == null
              ? "—"
              : `${formatPct(ipo.firstDayClosePct)}${ipo.firstDayAra ? " (ARA)" : ""}`}
          </Field>
        </OfferingFields>
        {detail?.divestmentNote ? (
          <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-ink">{detail.divestmentNote}</p>
        ) : null}
      </Panel>

      {detail ? <UsesPanel detail={detail} /> : null}

      <Panel title="Kinerja sejak IPO" meta={performance.points.length ? `${performance.points.length} titik penutupan` : undefined} bodyClassName="">
        <div className="grid grid-cols-2 gap-px bg-rule sm:grid-cols-3 xl:grid-cols-6">
          {perfStats.map((stat) => (
            <div key={stat.label} className="bg-panel px-4 py-3">
              <p className="text-micro font-semibold uppercase tracking-[0.1em] text-dim">{stat.label}</p>
              <p className={`mt-1 font-display text-lg font-bold tabular-nums ${stat.tone ?? "text-ink-hi"}`}>{stat.value}</p>
            </div>
          ))}
        </div>
        <IpoPerfChart points={performance.points} ipoPrice={ipo.ipoPrice} />
      </Panel>

      <SourcesPanel ticker={code} sources={detail ? detail.sources : [YEAR_SOURCES[year] ?? "Dataset E-IPO IDX Terminal"]} />
    </div>
  );
}

async function UpcomingDetail({ ipo }: { ipo: UpcomingIpo }) {
  const code = ipo.ticker;
  const detail = OFFERING_DETAILS[code] ?? null;
  const summary = COMPANY_SUMMARIES[code] ?? null;
  const highlight = getUpcomingHighlight(ipo, jakartaTodayIso());

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel title={`${code} — ${ipo.company}`} meta="IPO mendatang · e-IPO" bodyClassName="px-4 py-4">
        {highlight ? (
          <div className="-mx-4 -mt-4 mb-4">
            <HighlightBanner highlight={highlight} />
          </div>
        ) : null}
        <Link href="/e-ipo" aria-label="Kembali ke E-IPO" className="mb-3 inline-flex items-center gap-1.5 border border-rule bg-panel-hi px-2 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:border-amber hover:text-amber">
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" /> Kembali
        </Link>
        <div className="flex flex-wrap items-center gap-4">
          <CompanyLogo code={code} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-xs text-dim">
              <span className="bg-amber/15 px-1.5 py-0.5 font-bold uppercase tracking-[0.08em] text-amber">{ipo.stageLabel}</span>
              <span className="bg-panel-hi px-1.5 py-0.5 font-bold uppercase tracking-[0.08em]">Listing {fmtDate(ipo.listingDate)}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-micro uppercase tracking-[0.1em] text-dim">Harga penawaran</p>
            <p className="font-display text-3xl font-bold tabular-nums text-ink-hi">
              {ipo.finalPrice != null ? formatPrice(ipo.finalPrice) : ipo.priceRange ? `${formatPrice(ipo.priceRange[0])}–${formatPrice(ipo.priceRange[1])}` : "—"}
            </p>
            <p className="text-sm text-dim">{ipo.finalPrice != null ? "harga final" : "kisaran book building"}</p>
          </div>
        </div>
        {ipo.note ? <p className="mt-3 border-l-2 border-amber bg-amber/10 px-3 py-2 text-xs leading-relaxed text-ink">{ipo.note}</p> : null}
      </Panel>

      {summary ? (
        <Panel title="Tentang perusahaan" bodyClassName="px-4 py-4">
          <p className="max-w-4xl text-sm leading-relaxed text-ink">{summary}</p>
        </Panel>
      ) : null}

      <Panel title="Penawaran (IPO)" bodyClassName="">
        <OfferingFields detail={detail}>
          <Field label="Harga final">{ipo.finalPrice != null ? formatPrice(ipo.finalPrice) : "belum ditetapkan"}</Field>
          <Field label="Saham ditawarkan">{fmtShares(ipo.maxShares)}</Field>
          <Field label="Target dana (maks)">{fmtProceeds(ipo.maxProceeds)}</Field>
          <Field label="Book building">{ipo.bookBuilding ?? "—"}</Field>
          <Field label="Masa penawaran">{ipo.offeringPeriod ?? "—"}</Field>
          <Field label="Tanggal listing">{fmtDate(ipo.listingDate)}</Field>
          <Field label="Penjamin emisi">{ipo.underwriters.join(" · ")}</Field>
          <Field label="Waran (ringkas)">{ipo.warrants ?? "—"}</Field>
        </OfferingFields>
        {detail?.divestmentNote ? (
          <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-ink">{detail.divestmentNote}</p>
        ) : null}
      </Panel>

      {detail ? <UsesPanel detail={detail} /> : null}

      <SourcesPanel ticker={code} sources={detail ? detail.sources : ["e-ipo.co.id"]} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Per-year endpoint (/e-ipo/2026, /e-ipo/2025, …)                     */
/* ------------------------------------------------------------------ */

const RETURN_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });

/** Diverging return bars for a year's best and worst performers. */
function ReturnBars({ rows }: { rows: PastIpoRow[] }) {
  const withReturn = rows.filter((row) => row.returnSinceIpo != null);
  if (withReturn.length === 0) return <p className="px-4 py-6 text-sm text-dim">Harga live tidak tersedia untuk kohort ini.</p>;
  const sorted = [...withReturn].sort((a, b) => (b.returnSinceIpo ?? 0) - (a.returnSinceIpo ?? 0));
  const picks = sorted.length <= 16 ? sorted : [...sorted.slice(0, 8), ...sorted.slice(-8)];
  const maxAbs = Math.max(...picks.map((row) => Math.abs(row.returnSinceIpo ?? 0)), 1);
  return (
    <div className="flex flex-col px-4 py-3">
      {picks.map((row) => {
        const value = row.returnSinceIpo ?? 0;
        const width = Math.max(1.5, (Math.abs(value) / maxAbs) * 50);
        const positive = value >= 0;
        return (
          <div key={row.ticker} className="flex items-center gap-3 border-b border-rule/40 py-1.5 last:border-0">
            <Link href={`/e-ipo/${row.ticker}`} className="w-14 shrink-0 font-display text-xs font-bold tracking-wide text-cyan hover:underline">
              {row.ticker}
            </Link>
            <div className="relative h-4 min-w-0 flex-1">
              <span className="absolute inset-y-0 left-1/2 w-px bg-rule" aria-hidden="true" />
              <span
                className={`absolute inset-y-0.5 ${positive ? "bg-up" : "bg-down"}`}
                style={positive ? { left: "50%", width: `${width}%` } : { right: "50%", width: `${width}%` }}
                aria-hidden="true"
              />
            </div>
            <span className={`w-24 shrink-0 text-right text-xs font-bold tabular-nums ${positive ? "text-up" : "text-down"}`}>
              {RETURN_FMT.format(value)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

async function YearDetail({ year }: { year: number }) {
  const summary = YEAR_SUMMARIES.find((entry) => entry.year === year);
  if (!summary) notFound();
  const allRows = await getPastIpoRows();
  const rows = allRows.filter((row) => Number(row.listingDate.slice(0, 4)) === year);
  const returns = rows.map((row) => row.returnSinceIpo).filter((v): v is number => v != null).sort((a, b) => a - b);
  const mean = returns.length ? returns.reduce((sum, v) => sum + v, 0) / returns.length : null;
  const median = returns.length
    ? returns.length % 2 === 1
      ? returns[(returns.length - 1) / 2]
      : (returns[returns.length / 2 - 1] + returns[returns.length / 2]) / 2
    : null;
  const gainers = returns.filter((v) => v > 0).length;
  const best = rows.reduce<PastIpoRow | null>((acc, row) => (row.returnSinceIpo != null && (acc == null || row.returnSinceIpo > (acc.returnSinceIpo ?? 0)) ? row : acc), null);
  const worst = rows.reduce<PastIpoRow | null>((acc, row) => (row.returnSinceIpo != null && (acc == null || row.returnSinceIpo < (acc.returnSinceIpo ?? 0)) ? row : acc), null);

  const stats: { label: string; value: string; tone?: string }[] = [
    { label: "Jumlah IPO", value: `${summary.count} emiten` },
    { label: "Total dana terhimpun", value: fmtProceeds(summary.totalProceeds) },
    { label: "Rata-rata return sejak IPO", value: mean != null ? `${RETURN_FMT.format(mean)}%` : "—", tone: mean == null || mean === 0 ? undefined : mean > 0 ? "text-up" : "text-down" },
    { label: "Median return sejak IPO", value: median != null ? `${RETURN_FMT.format(median)}%` : "—", tone: median == null || median === 0 ? undefined : median > 0 ? "text-up" : "text-down" },
    { label: "Di atas harga IPO", value: returns.length ? `${gainers} dari ${returns.length} (${RETURN_FMT.format((gainers / returns.length) * 100).replace("+", "")}%)` : "—" },
    { label: "IPO terbesar", value: summary.largestTicker ? `${summary.largestTicker} · ${fmtProceeds(summary.largestProceeds)}` : "—" },
    { label: "Return terbaik", value: best ? `${best.ticker} · ${RETURN_FMT.format(best.returnSinceIpo ?? 0)}%` : "—", tone: "text-up" },
    { label: "Return terburuk", value: worst ? `${worst.ticker} · ${RETURN_FMT.format(worst.returnSinceIpo ?? 0)}%` : "—", tone: "text-down" },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel title={`IPO ${year}`} meta={`${summary.count} emiten · kohort ${year}`} bodyClassName="px-4 py-4">
        <p className="flex flex-wrap items-center gap-2 text-xs">
          <Link href="/e-ipo" className="font-bold text-cyan hover:underline">← Semua tahun</Link>
          <span aria-hidden="true" className="text-dim">·</span>
          {YEAR_SUMMARIES.map((entry) => (
            <Link
              key={entry.year}
              href={`/e-ipo/${entry.year}`}
              className={`px-2 py-1 font-display font-bold tabular-nums ${entry.year === year ? "bg-amber/15 text-amber" : "bg-panel-hi text-dim hover:text-ink-hi"}`}
            >
              {entry.year}
            </Link>
          ))}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-px bg-rule xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-panel px-4 py-3">
              <p className="text-micro font-semibold uppercase leading-relaxed tracking-[0.1em] text-dim">{stat.label}</p>
              <p className={`mt-1 break-words font-display text-lg font-bold leading-tight tabular-nums ${stat.tone ?? "text-ink-hi"}`}>{stat.value}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Kinerja kohort — return sejak IPO" meta="Harga live vs harga IPO" bodyClassName="">
        <ReturnBars rows={rows} />
      </Panel>

      <Panel title={`IPO Terdaftar ${year}`} meta="Harga kini live" bodyClassName="">
        <EIpoBoard rows={rows} lockYear />
      </Panel>

      <SourcesPanel sources={[YEAR_SOURCES[year] ?? "Dataset E-IPO IDX Terminal"]} />
    </div>
  );
}

export default async function IpoDetailPage(props: DetailPageProps) {
  await requireUser();
  const { ticker } = await props.params;
  const code = ticker.toUpperCase();
  if (/^\d{4}$/.test(code)) {
    const year = Number(code);
    if (YEAR_SUMMARIES.some((entry) => entry.year === year)) return <YearDetail year={year} />;
    notFound();
  }
  const upcoming = findUpcomingIpo(code);
  if (upcoming) return <UpcomingDetail ipo={upcoming} />;
  const past = findPastIpo(code);
  if (!past) notFound();
  return <PastDetail ipo={past} />;
}
