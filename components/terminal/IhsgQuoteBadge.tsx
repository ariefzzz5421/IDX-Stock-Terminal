"use client";

import { useEffect, useRef, useState } from "react";
import { directionClass } from "@/lib/format";
import type { IhsgQuote } from "@/lib/market-data/ihsg";
import { feedStorageKey, parseStoredSnapshot, retryDelayMs } from "@/lib/feed-guard";
import { InlineBrandLoader } from "@/components/branding/InlineBrandLoader";
import { StaleBadge } from "@/components/terminal/FeedGuard";

const number = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const STORAGE_KEY = feedStorageKey("ihsg");

function persist(quote: IhsgQuote) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ value: quote, storedAt: Date.now() }));
  } catch { /* storage may be blocked; server last-good still applies */ }
}

/**
 * Anti-blank IHSG badge: fresh quote > server last-good (stale badge) >
 * localStorage last-good (stale badge) > loader + fast auto-retry.
 * A failed refresh never blanks a value already on screen.
 */
export function IhsgQuoteBadge({ initial }: { initial: IhsgQuote | null }) {
  const [quote, setQuote] = useState<IhsgQuote | null>(initial);
  const [staleAt, setStaleAt] = useState<number | null>(
    initial?.stale ? initial.staleAt ?? Date.now() : null,
  );
  const attempt = useRef(0);

  useEffect(() => {
    if (initial && !initial.stale) persist(initial);
    if (!initial) {
      try {
        const hit = parseStoredSnapshot<IhsgQuote>(localStorage.getItem(STORAGE_KEY));
        if (hit && hit.value.price > 0) {
          setQuote(hit.value);
          setStaleAt(hit.storedAt);
        }
      } catch { /* loader state remains */ }
    }
  }, [initial]);

  useEffect(() => {
    let alive = true;
    let timer: number;
    const refresh = async () => {
      let ok = false;
      if (!document.hidden) {
        try {
          const response = await fetch("/api/market/ihsg", { cache: "no-store" });
          if (response.ok) {
            const latest = (await response.json()) as IhsgQuote;
            if (alive && latest.price > 0) {
              setQuote(latest);
              setStaleAt(latest.stale ? latest.staleAt ?? Date.now() : null);
              if (!latest.stale) persist(latest);
              ok = !latest.stale;
            }
          }
        } catch {
          // Keep the last dated value; a failed refresh must not blank it.
        }
      }
      if (!alive) return;
      attempt.current = ok ? 0 : attempt.current + 1;
      timer = window.setTimeout(refresh, ok ? 45_000 : retryDelayMs(attempt.current));
    };
    timer = window.setTimeout(refresh, quote ? 45_000 : retryDelayMs(0));
    const onVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; window.clearTimeout(timer); document.removeEventListener("visibilitychange", onVisible); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div aria-label="IHSG, delayed data" className="flex w-full min-w-0 items-center gap-2.5 px-3 py-1.5 lg:min-w-52 lg:px-4">
    <span className="shrink-0 font-display text-sm font-bold tracking-widest text-amber">IHSG</span>
    {quote ? <>
      <div className="min-w-0 flex-1 leading-tight"><div className="flex items-baseline justify-between gap-2 sm:justify-start sm:gap-1.5"><strong className="whitespace-nowrap font-display text-base font-bold tabular-nums text-ink-hi lg:text-lg">{number.format(quote.price)}</strong><span className={`ml-auto whitespace-nowrap text-[11px] font-bold tabular-nums sm:ml-0 ${directionClass(quote.change)}`}><span className="hidden sm:inline">{quote.change >= 0 ? "+" : ""}{number.format(quote.change)} </span>{quote.changePct >= 0 ? "+" : ""}{number.format(quote.changePct)}%</span></div></div>
      {staleAt ? <StaleBadge storedAt={staleAt} /> : null}
    </> : <span role="status" className="flex items-center gap-2 text-xs text-dim"><InlineBrandLoader size="sm" label="IHSG" />Memuat IHSG…</span>}
  </div>;
}
