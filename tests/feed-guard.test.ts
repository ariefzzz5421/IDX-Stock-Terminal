import assert from "node:assert/strict";
import test from "node:test";
import {
  feedStorageKey,
  parseStoredSnapshot,
  retryDelayMs,
  wibTimeLabel,
} from "../lib/feed-guard";
import {
  clearLastGood,
  recallLastGood,
  rememberLastGood,
  UPSTREAM_TIMEOUT_MS,
} from "../lib/market-data/last-good";

test("upstream timeout is 6s", () => {
  assert.equal(UPSTREAM_TIMEOUT_MS, 6_000);
});

test("server last-good returns the stored snapshot until it ages out", () => {
  clearLastGood();
  const now = Date.UTC(2026, 11, 17, 7, 0, 0);
  rememberLastGood("ihsg", { price: 8_100 }, now);
  assert.deepEqual(recallLastGood("ihsg", now + 60_000)?.value, { price: 8_100 });
  assert.equal(recallLastGood("ihsg", now + 25 * 60 * 60 * 1000), null);
  assert.equal(recallLastGood("missing", now), null);
});

test("stored client snapshot parses only fresh, well-formed values", () => {
  const now = Date.UTC(2026, 11, 17, 7, 0, 0);
  const raw = JSON.stringify({ value: ["BBCA 8100"], storedAt: now - 5_000 });
  assert.deepEqual(parseStoredSnapshot(raw, now)?.value, ["BBCA 8100"]);
  assert.equal(parseStoredSnapshot(null, now), null);
  assert.equal(parseStoredSnapshot("not json", now), null);
  assert.equal(parseStoredSnapshot(JSON.stringify({ value: null, storedAt: now }), now), null);
  assert.equal(
    parseStoredSnapshot(JSON.stringify({ value: [1], storedAt: now - 25 * 60 * 60 * 1000 }), now),
    null,
  );
  assert.equal(feedStorageKey("ihsg"), "idx-lastgood:ihsg");
});

test("auto-retry backs off 5s/10s/20s then holds at 30s", () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(retryDelayMs), [5_000, 10_000, 20_000, 30_000, 30_000]);
});

test("stale label is Asia/Jakarta wall time", () => {
  // 07:32 UTC = 14:32 WIB.
  assert.equal(wibTimeLabel(Date.UTC(2026, 11, 17, 7, 32)), "14:32 WIB");
});
