/**
 * Pure helpers for the client anti-blank feed guard: localStorage
 * last-good snapshots, stale labelling and auto-retry backoff.
 * Kept dependency-free so tests can import it directly.
 */

export type StoredSnapshot<T = unknown> = { value: T; storedAt: number };

export const FEED_STORAGE_PREFIX = "idx-lastgood:";

/** Snapshots older than this are not shown as stale data. */
export const FEED_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function feedStorageKey(feedKey: string): string {
  return `${FEED_STORAGE_PREFIX}${feedKey}`;
}

export function parseStoredSnapshot<T = unknown>(
  raw: string | null,
  now = Date.now(),
): StoredSnapshot<T> | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredSnapshot<T>>;
    if (typeof parsed.storedAt !== "number" || !Number.isFinite(parsed.storedAt)) return null;
    if (parsed.value === undefined || parsed.value === null) return null;
    if (now - parsed.storedAt > FEED_MAX_AGE_MS || parsed.storedAt > now + 60_000) return null;
    return { value: parsed.value, storedAt: parsed.storedAt };
  } catch {
    return null;
  }
}

/** Auto-retry schedule for an unavailable feed: 5s, 10s, 20s, then 30s. */
export function retryDelayMs(attempt: number): number {
  const steps = [5_000, 10_000, 20_000, 30_000];
  return steps[Math.min(Math.max(attempt, 0), steps.length - 1)];
}

/** "14:32 WIB" in Asia/Jakarta regardless of the viewer's timezone. */
export function wibTimeLabel(epochMs: number): string {
  return (
    new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(new Date(epochMs)).replace(".", ":") + " WIB"
  );
}
