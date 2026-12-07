import "server-only";

import type { IhsgPoint } from "./idx-history-data";

export type { HistoryCategory, HistoryEvent, IhsgPoint, SejarahEventView } from "./idx-history-data";
export { CATEGORY_COLORS, HISTORY_EVENTS } from "./idx-history-data";

/**
 * IHSG monthly-close series for the Sejarah chart: Yahoo Finance's ^JKSE
 * monthly history (Apr 1990 → today), fetched live and memoised. Event
 * markers sit on the monthly close of the event's month, while the detail
 * card prefers the researched event-day level when one exists.
 */

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";

const CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
/** Monthly history barely moves; an hour keeps today's point fresh enough. */
const SERIES_TTL_MS = 3_600_000;

/* ------------------------------------------------------------------ */
/* IHSG monthly series (Yahoo ^JKSE)                                   */
/* ------------------------------------------------------------------ */

type YahooChartBody = {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close?: (number | null)[] }> };
    }>;
  };
};

let cache: { at: number; points: IhsgPoint[] } | null = null;

/** Monthly IHSG closes, Apr 1990 → today. Empty array when Yahoo refuses. */
export async function getIhsgMonthlySeries(): Promise<IhsgPoint[]> {
  if (cache && Date.now() - cache.at < SERIES_TTL_MS) return cache.points;
  try {
    const url = `${CHART_URL}/${encodeURIComponent("^JKSE")}?range=max&interval=1mo`;
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`Yahoo chart ^JKSE: ${res.status}`);
    const body = (await res.json()) as YahooChartBody;
    const result = body.chart?.result?.[0];
    const stamps = result?.timestamp ?? [];
    const closes = result?.indicators?.quote?.[0]?.close ?? [];
    const byMonth = new Map<string, IhsgPoint>();
    stamps.forEach((ts, i) => {
      const close = closes[i];
      if (close == null || !Number.isFinite(close)) return;
      const time = new Date(ts * 1000).toISOString().slice(0, 10);
      byMonth.set(time.slice(0, 7), { time, value: Math.round(close * 100) / 100 });
    });
    const points = [...byMonth.values()].sort((a, b) => (a.time < b.time ? -1 : 1));
    if (points.length > 0) cache = { at: Date.now(), points };
    return points;
  } catch {
    return cache?.points ?? [];
  }
}

/** The monthly close of an event's month, for markers and fallback display. */
export function monthClose(points: IhsgPoint[], isoDate: string): IhsgPoint | null {
  const month = isoDate.slice(0, 7);
  return points.find((point) => point.time.slice(0, 7) === month) ?? null;
}
