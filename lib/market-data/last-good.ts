/**
 * Server-side last-good snapshot store (anti-blank feed).
 *
 * When an upstream feed fails, callers return the most recent successful
 * payload from this store — explicitly flagged stale — instead of an
 * empty/null branch that renders a blank panel. The store lives on
 * globalThis so it survives module reloads within one server instance.
 * It is per-instance memory only: a cold start with a dead upstream still
 * has nothing, and callers must render their unavailable state then.
 */

export type LastGood<T> = { value: T; storedAt: number };

const MAX_AGE_MS = 24 * 60 * 60 * 1000;

type Store = Map<string, LastGood<unknown>>;

function store(): Store {
  const g = globalThis as typeof globalThis & { __idxLastGood?: Store };
  if (!g.__idxLastGood) g.__idxLastGood = new Map();
  return g.__idxLastGood;
}

export function rememberLastGood<T>(key: string, value: T, now = Date.now()): void {
  store().set(key, { value, storedAt: now });
}

export function recallLastGood<T>(key: string, now = Date.now()): LastGood<T> | null {
  const hit = store().get(key) as LastGood<T> | undefined;
  if (!hit) return null;
  if (now - hit.storedAt > MAX_AGE_MS) {
    store().delete(key);
    return null;
  }
  return hit;
}

export function clearLastGood(key?: string): void {
  if (key) store().delete(key);
  else store().clear();
}

/** Shared upstream timeout: a hung feed must fail fast into last-good. */
export const UPSTREAM_TIMEOUT_MS = 6_000;
