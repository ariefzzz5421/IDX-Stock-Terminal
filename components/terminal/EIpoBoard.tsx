"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CompanyLogo } from "./CompanyLogo";
import type { PastIpoRow } from "@/lib/e-ipo";
import { formatPrice, formatValue } from "@/lib/format";

const DATE_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const SHARES_FMT = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const PCT_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });

function fmtDate(iso: string): string {
  return DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}
function fmtShares(shares: number | null): string {
  if (shares == null) return "—";
  if (shares >= 1e9) return `${SHARES_FMT.format(shares / 1e9)} M`;
  if (shares >= 1e6) return `${SHARES_FMT.format(shares / 1e6)} jt`;
  return SHARES_FMT.format(shares);
}
function fmtProceeds(value: number | null): string {
  return value == null ? "—" : formatValue(value);
}
function fmtPct(value: number | null | undefined): string {
  return value == null ? "—" : `${PCT_FMT.format(value)}%`;
}
function pctClass(value: number | null | undefined): string {
  if (value == null || value === 0) return "text-ink";
  return value > 0 ? "text-up" : "text-down";
}

const SELECT_CLASS =
  "border border-rule bg-panel px-2.5 py-2 text-xs font-bold text-ink outline-none transition-colors hover:border-dim focus:border-amber";

/** Past-IPO board with year / board dropdown filters (client-side over the
 * server-fetched rows, live prices included). `lockYear` hides the year
 * dropdown on the per-year pages, where the rows are already one cohort. */
export function EIpoBoard({ rows, lockYear = false }: { rows: PastIpoRow[]; lockYear?: boolean }) {
  const [year, setYear] = useState<string>("all");
  const [sort, setSort] = useState<string>("newest");
  const [query, setQuery] = useState("");

  const years = useMemo(
    () => [...new Set(rows.map((row) => row.listingDate.slice(0, 4)))].sort((a, b) => (a < b ? 1 : -1)),
    [rows],
  );
  const filtered = useMemo(() => {
    const base = rows.filter((row) => {
      if (year !== "all" && row.listingDate.slice(0, 4) !== year) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        if (!row.ticker.toLowerCase().includes(q) && !row.company.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    if (sort === "best" || sort === "worst") {
      // Performance = return since IPO price; rows without a live price sink last.
      const dir = sort === "best" ? -1 : 1;
      return [...base].sort((a, b) => {
        if (a.returnSinceIpo == null && b.returnSinceIpo == null) return 0;
        if (a.returnSinceIpo == null) return 1;
        if (b.returnSinceIpo == null) return -1;
        return dir * (a.returnSinceIpo - b.returnSinceIpo);
      });
    }
    return base;
  }, [rows, year, sort, query]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 border-b border-rule px-4 py-3">
        {lockYear ? null : (
          <label className="flex items-center gap-2 text-micro font-bold uppercase tracking-[0.1em] text-dim">
            Tahun
            <select value={year} onChange={(e) => setYear(e.target.value)} className={SELECT_CLASS} aria-label="Filter tahun listing">
              <option value="all">Semua tahun</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </label>
        )}
        <label className="flex items-center gap-2 text-micro font-bold uppercase tracking-[0.1em] text-dim">
          Performa
          <select value={sort} onChange={(e) => setSort(e.target.value)} className={SELECT_CLASS} aria-label="Urutkan berdasarkan performa sejak IPO">
            <option value="newest">Listing terbaru</option>
            <option value="best">Best performance</option>
            <option value="worst">Worst performance</option>
          </select>
        </label>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari kode / nama emiten…"
          className="min-w-44 flex-1 border border-rule bg-panel px-3 py-2 text-xs text-ink outline-none transition-colors placeholder:text-dim hover:border-dim focus:border-amber sm:max-w-64"
          aria-label="Cari emiten"
        />
        <span className="ml-auto text-xs tabular-nums text-dim">
          Menampilkan <strong className="text-ink-hi">{filtered.length}</strong> dari {rows.length} IPO
        </span>
      </div>

      {filtered.length === 0 ? (
        <p className="px-4 py-10 text-sm text-dim">Tidak ada IPO yang cocok dengan filter ini.</p>
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="bg-panel-hi text-left">
                  {["Emiten", "Listing", "Harga IPO", "Harga Kini", "Sejak IPO", "Hari 1", "Saham Ditawarkan", "Dana Terhimpun", "Papan"].map((h, i) => (
                    <th key={h} className={`px-4 py-2.5 font-display text-micro font-bold uppercase tracking-[0.12em] text-amber ${i >= 2 && i <= 7 ? "text-right" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((ipo) => (
                  <tr key={ipo.ticker} className="relative cursor-pointer border-b border-rule/60 transition-colors last:border-0 hover:bg-panel-hi">
                    <td className="px-4 py-2.5">
                      <span className="flex min-w-0 items-center gap-2.5">
                        <CompanyLogo code={ipo.ticker} size="sm" />
                        <span className="min-w-0">
                          <Link href={`/e-ipo/${ipo.ticker}`} aria-label={`Detail IPO ${ipo.ticker}`} className="font-display text-sm font-bold tracking-wide text-cyan after:absolute after:inset-0 hover:underline">
                            {ipo.ticker}
                          </Link>
                          <span className="block max-w-72 truncate text-[11px] text-dim" title={ipo.company}>{ipo.company}</span>
                        </span>
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-ink">{fmtDate(ipo.listingDate)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-ink">{formatPrice(ipo.ipoPrice)}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-ink-hi">{formatPrice(ipo.livePrice)}</td>
                    <td className={`px-4 py-2.5 text-right font-bold tabular-nums ${pctClass(ipo.returnSinceIpo)}`}>{fmtPct(ipo.returnSinceIpo)}</td>
                    <td className={`px-4 py-2.5 text-right tabular-nums ${pctClass(ipo.firstDayClosePct)}`}>
                      {ipo.firstDayClosePct == null ? "—" : <>{fmtPct(ipo.firstDayClosePct)}{ipo.firstDayAra ? <span className="ml-1 text-micro font-bold uppercase text-amber">ARA</span> : null}</>}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-ink">{fmtShares(ipo.sharesOffered)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-ink">{fmtProceeds(ipo.proceeds)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-ink">{ipo.board ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col lg:hidden">
            {filtered.map((ipo) => (
              <Link key={ipo.ticker} href={`/e-ipo/${ipo.ticker}`} aria-label={`Detail IPO ${ipo.ticker}`} className="block border-b border-rule/60 px-4 py-3 transition-colors last:border-0 active:bg-panel-hi">
                <div className="flex items-center gap-2.5">
                  <CompanyLogo code={ipo.ticker} size="md" />
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-base font-bold tracking-wide text-cyan">{ipo.ticker}</span>
                    <p className="truncate text-[11px] text-dim" title={ipo.company}>{ipo.company}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold tabular-nums text-ink-hi">{formatPrice(ipo.livePrice)}</p>
                    <p className={`text-[11px] font-bold tabular-nums ${pctClass(ipo.returnSinceIpo)}`}>{fmtPct(ipo.returnSinceIpo)}</p>
                  </div>
                </div>
                <dl className="mt-2.5 grid grid-cols-3 gap-2 text-[11px]">
                  <div><dt className="uppercase tracking-wide text-dim">Listing</dt><dd className="mt-0.5 tabular-nums text-ink">{fmtDate(ipo.listingDate)}</dd></div>
                  <div><dt className="uppercase tracking-wide text-dim">Harga IPO</dt><dd className="mt-0.5 tabular-nums text-ink">{formatPrice(ipo.ipoPrice)}</dd></div>
                  <div><dt className="uppercase tracking-wide text-dim">Dana</dt><dd className="mt-0.5 tabular-nums text-ink">{fmtProceeds(ipo.proceeds)}</dd></div>
                </dl>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
