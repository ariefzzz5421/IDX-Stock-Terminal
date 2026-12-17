import "server-only";

import { recallLastGood, rememberLastGood, UPSTREAM_TIMEOUT_MS } from "./last-good";

export type GlobalQuote = {
  id: string;
  label: string;
  sub: string;
  price: number | null;
  changePct: number | null;
  icon: "spx" | "ihsg" | "gold" | "coal" | "oil" | "btc" | "nikkei" | "hsi" | "stoxx" | "ftse";
  usd: boolean;
};

const ASSETS = [
  { id: "spx", label: "S&P 500", sub: "Indeks AS", tv: "SP:SPX", icon: "spx", usd: false },
  { id: "nikkei", label: "Nikkei 225", sub: "Indeks Jepang", tv: "TVC:NI225", icon: "nikkei", usd: false },
  { id: "hsi", label: "Hang Seng", sub: "Indeks Hong Kong", tv: "TVC:HSI", icon: "hsi", usd: false },
  { id: "stoxx", label: "EURO STOXX 50", sub: "Indeks Eurozone", tv: "TVC:SX5E", icon: "stoxx", usd: false },
  { id: "ftse", label: "FTSE 100", sub: "Indeks Inggris", tv: "TVC:UKX", icon: "ftse", usd: false },
  { id: "ihsg", label: "IHSG", sub: "Indeks BEI", tv: "IDX:COMPOSITE", icon: "ihsg", usd: false },
  { id: "gold", label: "GOLD", sub: "Emas · US$/oz", tv: "TVC:GOLD", icon: "gold", usd: true },
  { id: "coal", label: "COAL", sub: "Newcastle · US$/t", tv: "ICEEUR:ATW1!", icon: "coal", usd: true },
  { id: "oil", label: "OIL", sub: "WTI · US$/bbl", tv: "NYMEX:CL1!", icon: "oil", usd: true },
  { id: "btc", label: "BITCOIN", sub: "BTC/USD", tv: "BITSTAMP:BTCUSD", icon: "btc", usd: true },
] as const;

export type GlobalTapeResult = {
  quotes: GlobalQuote[];
  /** True when quotes are the server last-good snapshot. */
  stale: boolean;
  staleAt: number | null;
};

/** Global tape quotes from the same delayed scanner family as the IDX boards. */
export async function getGlobalTape(): Promise<GlobalTapeResult> {
  try {
    const response = await fetch("https://scanner.tradingview.com/global/scan", {
      method: "POST",
      cache: "force-cache",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        symbols: { tickers: ASSETS.map((a) => a.tv) },
        columns: ["name", "close", "change"],
      }),
      next: { revalidate: 90 },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Scanner ${response.status}`);
    const body = (await response.json()) as { data?: { s: string; d: unknown[] }[] };
    const bySymbol = new Map((body.data ?? []).map((row) => [row.s, row.d]));
    const quotes = ASSETS.map((asset) => {
      const d = bySymbol.get(asset.tv);
      const price = typeof d?.[1] === "number" ? d[1] : null;
      const changePct = typeof d?.[2] === "number" ? d[2] : null;
      return { id: asset.id, label: asset.label, sub: asset.sub, icon: asset.icon, usd: asset.usd, price, changePct };
    }).filter((q) => q.price != null);
    if (!quotes.length) throw new Error("Scanner returned no priced assets");
    rememberLastGood("global-tape", quotes);
    return { quotes, stale: false, staleAt: null };
  } catch (error) {
    console.error("[global-tape] unavailable:", error);
    const last = recallLastGood<GlobalQuote[]>("global-tape");
    return last
      ? { quotes: last.value, stale: true, staleAt: last.storedAt }
      : { quotes: [], stale: false, staleAt: null };
  }
}
