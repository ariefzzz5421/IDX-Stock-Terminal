"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";

export type BiggestIpoRow = {
  rank: number;
  ticker: string;
  company: string;
  dateLabel: string;
  proceedsLabel: string;
  basis: string;
  href: string | null;
};

const VISIBLE_COUNT = 10;

/**
 * All-time biggest IPOs: the top 10 are always visible; the rest of the
 * Top 50 sits behind a show-more toggle, per the requested list model.
 */
export function BiggestIpos({ rows }: { rows: BiggestIpoRow[] }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? rows : rows.slice(0, VISIBLE_COUNT);
  const hiddenCount = rows.length - VISIBLE_COUNT;

  return (
    <div>
      <ol>
        {visible.map((row) => (
          <li key={row.ticker} className="flex items-center gap-3 border-b border-rule/60 px-4 py-2.5 last:border-0 hover:bg-panel-hi">
            <span className={`w-7 shrink-0 text-right font-display text-sm font-bold tabular-nums ${row.rank <= 3 ? "text-amber" : "text-dim"}`}>
              {row.rank}
            </span>
            <CompanyLogo code={row.ticker} size="sm" />
            <span className="min-w-0 flex-1">
              {row.href ? (
                <Link href={row.href} className="font-display text-sm font-bold tracking-wide text-cyan hover:underline">
                  {row.ticker}
                </Link>
              ) : (
                <span className="font-display text-sm font-bold tracking-wide text-ink-hi">{row.ticker}</span>
              )}
              <span className="block truncate text-[11px] text-dim" title={row.company}>{row.company}</span>
              <span className="block text-[11px] text-dim sm:hidden">{row.dateLabel} · {row.basis}</span>
            </span>
            <span className="hidden shrink-0 text-xs tabular-nums text-dim md:block">{row.dateLabel}</span>
            <span className="hidden w-52 shrink-0 text-right text-[11px] leading-tight text-dim lg:block">{row.basis}</span>
            <span className="w-24 shrink-0 text-right font-display text-sm font-bold tabular-nums text-ink-hi sm:w-28">
              {row.proceedsLabel}
            </span>
          </li>
        ))}
      </ol>
      {hiddenCount > 0 ? (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-center gap-2 border-t border-rule px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.1em] text-amber transition-colors hover:bg-panel-hi"
        >
          {expanded ? (
            <>Tampilkan lebih sedikit <ChevronUp size={16} aria-hidden="true" /></>
          ) : (
            <>Tampilkan {hiddenCount} IPO terbesar lainnya <ChevronDown size={16} aria-hidden="true" /></>
          )}
        </button>
      ) : null}
    </div>
  );
}
