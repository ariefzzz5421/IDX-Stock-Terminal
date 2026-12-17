"use client";

/**
 * Anti-blank feed guard.
 *
 * Server pages pass `hasData` plus a small serializable snapshot (display
 * lines). When the feed is healthy the snapshot is persisted to
 * localStorage as last-good and nothing renders. When the feed is down:
 *   - with a stored snapshot: stale badge + last-good lines stay visible;
 *   - without one: InlineBrandLoader + 5 skeleton rows, never a blank panel;
 *   - either way an error/retry card auto-retries (5s/10s/20s/30s) via
 *     router.refresh() and offers a manual retry button.
 * A server-side stale payload (API last-good) renders just the stale badge.
 */

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { InlineBrandLoader } from "@/components/branding/InlineBrandLoader";
import {
  feedStorageKey,
  parseStoredSnapshot,
  retryDelayMs,
  wibTimeLabel,
} from "@/lib/feed-guard";
import { useProfileLanguage } from "@/components/profile/LanguageControl";

export function FeedSkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="grid gap-px bg-rule">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 bg-panel px-4 py-3">
          <span className="h-3 w-10 animate-pulse bg-panel-hi motion-reduce:animate-none" />
          <span className="h-3 flex-1 animate-pulse bg-panel-hi motion-reduce:animate-none" />
          <span className="h-3 w-16 animate-pulse bg-panel-hi motion-reduce:animate-none" />
          <span className="h-3 w-12 animate-pulse bg-panel-hi motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  );
}

/** Compact strip for tapes that previously returned null when empty. */
export function FeedUnavailableStrip({ label }: { label: string }) {
  const language = useProfileLanguage();
  return (
    <div
      role="status"
      className="flex items-center gap-3 border-y border-rule bg-panel px-4 py-2.5 text-xs text-dim"
    >
      <InlineBrandLoader size="sm" label={label} />
      <span>
        {language === "id"
          ? `${label} tidak tersedia — mencoba lagi otomatis`
          : `${label} unavailable — retrying automatically`}
      </span>
      <span className="ml-auto shrink-0 border border-amber/50 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
        {language === "id" ? "Feed mati" : "Feed down"}
      </span>
    </div>
  );
}

export function StaleBadge({ storedAt }: { storedAt: number }) {
  const language = useProfileLanguage();
  return (
    <span
      title={
        language === "id"
          ? "Data terakhir yang berhasil dimuat; feed sedang tidak tersedia"
          : "Last successfully loaded data; feed is currently unavailable"
      }
      className="inline-flex shrink-0 items-center gap-1 border border-amber/50 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber"
    >
      Stale · {wibTimeLabel(storedAt)}
    </span>
  );
}

export function FeedGuard({
  feedKey,
  hasData,
  stale = false,
  staleAt,
  snapshot,
  label,
}: {
  feedKey: string;
  hasData: boolean;
  /** Server returned its last-good snapshot instead of fresh data. */
  stale?: boolean;
  staleAt?: number;
  /** Display lines persisted as client last-good when the feed is healthy. */
  snapshot?: string[];
  label: string;
}) {
  const router = useRouter();
  const language = useProfileLanguage();
  const [stored, setStored] = useState<{ lines: string[]; storedAt: number } | null>(null);
  const [checked, setChecked] = useState(false);
  const attempt = useRef(0);
  const [retryTick, setRetryTick] = useState(0);

  // Persist healthy snapshots; read last-good when the feed is down.
  useEffect(() => {
    try {
      if (hasData && !stale && snapshot?.length) {
        localStorage.setItem(
          feedStorageKey(feedKey),
          JSON.stringify({ value: snapshot, storedAt: Date.now() }),
        );
      } else if (!hasData) {
        const hit = parseStoredSnapshot<string[]>(localStorage.getItem(feedStorageKey(feedKey)));
        if (hit && Array.isArray(hit.value)) {
          setStored({ lines: hit.value.slice(0, 5), storedAt: hit.storedAt });
        }
      }
    } catch {
      /* Private browsing may block storage; skeleton + retry still render. */
    }
    setChecked(true);
  }, [feedKey, hasData, stale, snapshot]);

  // Auto-retry while unavailable; stops as soon as fresh data renders.
  useEffect(() => {
    if (hasData) {
      attempt.current = 0;
      return;
    }
    const timer = window.setTimeout(() => {
      attempt.current += 1;
      setRetryTick((t) => t + 1);
      router.refresh();
    }, retryDelayMs(attempt.current));
    return () => window.clearTimeout(timer);
  }, [hasData, router, checked, retryTick]);

  if (hasData && !stale) return null;

  if (hasData && stale) {
    return (
      <div role="status" className="flex items-center gap-2 border-b border-rule bg-panel px-4 py-2 text-xs text-dim">
        <span>
          {language === "id"
            ? `${label}: menampilkan data terakhir, feed belum pulih`
            : `${label}: showing last data, feed not recovered yet`}
        </span>
        {staleAt ? <StaleBadge storedAt={staleAt} /> : null}
      </div>
    );
  }

  return (
    <section
      role="alert"
      aria-label={language === "id" ? `${label} tidak tersedia` : `${label} unavailable`}
      className="border-b border-rule bg-panel"
    >
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <InlineBrandLoader size="sm" label={label} />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ink-hi">
            {language === "id" ? `${label} tidak tersedia` : `${label} unavailable`}
          </p>
          <p className="text-xs text-dim">
            {stored
              ? language === "id"
                ? "Menampilkan data terakhir yang tersimpan di perangkat ini. Mencoba lagi otomatis…"
                : "Showing the last data stored on this device. Retrying automatically…"
              : language === "id"
                ? "Feed belum menjawab. Mencoba lagi otomatis…"
                : "The feed is not responding yet. Retrying automatically…"}
          </p>
        </div>
        {stored ? <StaleBadge storedAt={stored.storedAt} /> : null}
        <button
          type="button"
          onClick={() => router.refresh()}
          className="min-h-11 shrink-0 border border-amber px-4 text-xs font-bold uppercase tracking-wider text-amber transition-colors hover:bg-amber hover:text-void"
        >
          {language === "id" ? "Coba lagi" : "Retry"}
        </button>
      </div>
      {stored ? (
        <ul className="grid gap-px border-t border-rule bg-rule">
          {stored.lines.map((line, i) => (
            <li key={i} className="bg-panel px-4 py-2.5 font-mono text-xs tabular-nums text-ink">
              {line}
            </li>
          ))}
        </ul>
      ) : (
        <FeedSkeletonRows rows={5} />
      )}
    </section>
  );
}
