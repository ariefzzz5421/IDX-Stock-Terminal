import "server-only";

/**
 * Global market overview: the five benchmark world indices and the largest
 * listed companies by market capitalisation, all from Yahoo Finance.
 *
 * Indices ride the same keyless v8 chart API as lib/market-data/yahoo.ts.
 * Market caps only exist on the v7 quote endpoint, which Yahoo gates behind
 * a cookie + crumb handshake — that handshake runs server-side here and the
 * pair is memoised, with one forced refresh on a 401. If v7 still refuses,
 * each missing symbol falls back to the v10 quoteSummary price module.
 *
 * Nothing here is hardcoded: every number rendered by /global comes from one
 * of those responses at fetch time. A symbol whose fetch fails is dropped
 * (stocks) or rendered with "—" (indices) rather than invented.
 */

import { recallLastGood, rememberLastGood, UPSTREAM_TIMEOUT_MS } from "./last-good";

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";

const CHART_URL = "https://query1.finance.yahoo.com/v8/finance/chart";
const QUOTE_URL = "https://query1.finance.yahoo.com/v7/finance/quote";
const SUMMARY_URL = "https://query2.finance.yahoo.com/v10/finance/quoteSummary";

/** How long a fetched board stays fresh — mirrors `next: { revalidate: 300 }`. */
const BOARD_TTL_MS = 300_000;
/** Yahoo crumbs live far longer than this; 20 minutes is a safe reuse window. */
const CRUMB_TTL_MS = 20 * 60_000;

/* ------------------------------------------------------------------ */
/* Indices                                                             */
/* ------------------------------------------------------------------ */

export type MarketSession = {
  open: boolean;
  /** Exchange-local wall time at fetch, "HH:MM". */
  localTime: string;
};

export type GlobalIndex = {
  symbol: string;
  name: string;
  region: string;
  /** Country/region flag code; artwork lives in public/flags/<flag>.svg. */
  flag: string;
  city: string;
  level: number | null;
  change: number | null;
  changePct: number | null;
  /** Daily closes over the last month, oldest first. */
  spark: number[];
  session: MarketSession;
};

type IndexDef = {
  symbol: string;
  name: string;
  region: string;
  flag: string;
  city: string;
  timeZone: string;
  /** Session window in exchange-local minutes after midnight, Mon–Fri. */
  openMinute: number;
  closeMinute: number;
};

const INDEX_DEFS: IndexDef[] = [
  { symbol: "^GSPC", name: "S&P 500", region: "United States", flag: "us", city: "New York", timeZone: "America/New_York", openMinute: 9 * 60 + 30, closeMinute: 16 * 60 },
  { symbol: "^N225", name: "Nikkei 225", region: "Japan", flag: "jp", city: "Tokyo", timeZone: "Asia/Tokyo", openMinute: 9 * 60, closeMinute: 15 * 60 },
  { symbol: "^HSI", name: "Hang Seng", region: "Hong Kong", flag: "hk", city: "Hong Kong", timeZone: "Asia/Hong_Kong", openMinute: 9 * 60 + 30, closeMinute: 16 * 60 },
  { symbol: "^STOXX50E", name: "EURO STOXX 50", region: "Eurozone", flag: "eu", city: "Frankfurt", timeZone: "Europe/Berlin", openMinute: 9 * 60, closeMinute: 17 * 60 + 30 },
  { symbol: "^FTSE", name: "FTSE 100", region: "United Kingdom", flag: "gb", city: "London", timeZone: "Europe/London", openMinute: 8 * 60, closeMinute: 16 * 60 + 30 },
  { symbol: "000001.SS", name: "Shanghai Composite", region: "China", flag: "cn", city: "Shanghai", timeZone: "Asia/Shanghai", openMinute: 9 * 60 + 30, closeMinute: 15 * 60 },
  { symbol: "^KS11", name: "KOSPI", region: "South Korea", flag: "kr", city: "Seoul", timeZone: "Asia/Seoul", openMinute: 9 * 60, closeMinute: 15 * 60 + 30 },
  { symbol: "^STI", name: "STI", region: "Singapore", flag: "sg", city: "Singapore", timeZone: "Asia/Singapore", openMinute: 9 * 60, closeMinute: 17 * 60 },
  { symbol: "^AXJO", name: "S&P/ASX 200", region: "Australia", flag: "au", city: "Sydney", timeZone: "Australia/Sydney", openMinute: 10 * 60, closeMinute: 16 * 60 },
  { symbol: "^NSEI", name: "Nifty 50", region: "India", flag: "in", city: "Mumbai", timeZone: "Asia/Kolkata", openMinute: 9 * 60 + 15, closeMinute: 15 * 60 + 30 },
];

/**
 * Open/closed from the exchange's local hours only — weekday and wall-clock
 * window in its own timezone. No holiday calendar is consulted, and the UI
 * says so; this is a session clock, not an exchange status feed.
 */
function marketSession(def: IndexDef, now: Date): MarketSession {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: def.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = get("weekday");
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  const isWeekday = ["Mon", "Tue", "Wed", "Thu", "Fri"].includes(weekday);

  return {
    open: isWeekday && minutes >= def.openMinute && minutes < def.closeMinute,
    localTime: `${get("hour").padStart(2, "0")}:${get("minute").padStart(2, "0")}`,
  };
}

type YahooChartBody = {
  chart?: {
    result?: Array<{
      meta?: { regularMarketPrice?: number };
      indicators?: { quote?: Array<{ close?: (number | null)[] }> };
    }>;
    error?: { code?: string; description?: string };
  };
};

async function fetchIndex(def: IndexDef, now: Date): Promise<GlobalIndex> {
  const base: GlobalIndex = {
    symbol: def.symbol,
    name: def.name,
    region: def.region,
    flag: def.flag,
    city: def.city,
    level: null,
    change: null,
    changePct: null,
    spark: [],
    session: marketSession(def, now),
  };

  try {
    const url = new URL(`${CHART_URL}/${encodeURIComponent(def.symbol)}`);
    url.searchParams.set("interval", "1d");
    url.searchParams.set("range", "1mo");

    const response = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json" },
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Yahoo chart ${def.symbol} returned ${response.status}`);

    const body = (await response.json()) as YahooChartBody;
    if (body.chart?.error) throw new Error(`Yahoo chart ${def.symbol}: ${body.chart.error.description ?? body.chart.error.code}`);

    const result = body.chart?.result?.[0];
    const closes = (result?.indicators?.quote?.[0]?.close ?? []).filter(
      (value): value is number => typeof value === "number" && Number.isFinite(value),
    );
    const metaPrice = result?.meta?.regularMarketPrice;
    const level = typeof metaPrice === "number" && Number.isFinite(metaPrice) ? metaPrice : closes[closes.length - 1] ?? null;

    // The daily series' last bar is the current session (Yahoo updates it
    // intraday), so the day change is last close vs the close before it.
    let change: number | null = null;
    let changePct: number | null = null;
    if (closes.length >= 2) {
      const prevClose = closes[closes.length - 2];
      const lastClose = closes[closes.length - 1];
      if (prevClose > 0) {
        change = lastClose - prevClose;
        changePct = (change / prevClose) * 100;
      }
    }

    const index = { ...base, level, change, changePct, spark: closes };
    if (level !== null) rememberLastGood(`global-index:${def.symbol}`, index);
    return index;
  } catch (error) {
    console.warn(`[global] index ${def.symbol} unavailable:`, error);
    const last = recallLastGood<GlobalIndex>(`global-index:${def.symbol}`);
    // Keep the live session clock; only the numbers are last-good.
    return last ? { ...last.value, session: base.session } : base;
  }
}

export async function getGlobalIndices(): Promise<GlobalIndex[]> {
  const now = new Date();
  return Promise.all(INDEX_DEFS.map((def) => fetchIndex(def, now)));
}

/* ------------------------------------------------------------------ */
/* Top stocks by market cap                                            */
/* ------------------------------------------------------------------ */

export type GlobalStock = {
  ticker: string;
  name: string;
  exchange: string;
  price: number | null;
  changePct: number | null;
  marketCap: number;
  currency: string;
  logoUrl: string;
};

export type GlobalStocksResult = {
  /** Top 10 of the tracked candidates, market cap descending. */
  rows: GlobalStock[];
  /** How many candidates were tracked before the cut. */
  tracked: number;
  /** Epoch ms of the fetch that produced these rows. */
  fetchedAt: number;
  /** True when rows are the server last-good snapshot. */
  stale?: boolean;
  staleAt?: number;
};

/** The tracked universe the top 10 is ranked from. Identity only — every
 *  metric (name included, when Yahoo provides one) comes from the quote. */
const STOCK_CANDIDATES = [
  "NVDA", "AAPL", "MSFT", "GOOGL", "AMZN", "AVGO", "TSM", "META",
  "BRK-B", "LLY", "WMT", "JPM", "V", "MA", "XOM", "UNH",
] as const;

const FALLBACK_NAMES: Record<string, string> = {
  NVDA: "NVIDIA Corporation",
  AAPL: "Apple Inc.",
  MSFT: "Microsoft Corporation",
  GOOGL: "Alphabet Inc.",
  AMZN: "Amazon.com, Inc.",
  AVGO: "Broadcom Inc.",
  TSM: "Taiwan Semiconductor Manufacturing",
  META: "Meta Platforms, Inc.",
  "BRK-B": "Berkshire Hathaway Inc.",
  LLY: "Eli Lilly and Company",
  WMT: "Walmart Inc.",
  JPM: "JPMorgan Chase & Co.",
  V: "Visa Inc.",
  MA: "Mastercard Incorporated",
  XOM: "Exxon Mobil Corporation",
  UNH: "UnitedHealth Group Incorporated",
};

/** Official company logos served by companiesmarketcap (verified 200 for
 *  every candidate; GOOGL's file lives under the GOOG slug). Rendered by
 *  GlobalLogo — not CompanyLogo, whose IDX catalogue claims colliding US
 *  tickers (META) — with a monogram fallback if a file stops answering. */
function logoUrlFor(ticker: string): string {
  const slug = ticker === "GOOGL" ? "GOOG" : ticker;
  return `https://companiesmarketcap.com/img/company-logos/256/${slug}.png`;
}

function displayExchange(fullName: string | undefined, code: string | undefined): string {
  if (fullName?.startsWith("Nasdaq")) return "NASDAQ";
  if (fullName) return fullName;
  return code ?? "—";
}

/* ------------------------- crumb handshake ------------------------ */

type CrumbSession = { cookie: string; crumb: string; at: number };
let crumbSession: CrumbSession | null = null;

async function fetchCrumbSession(): Promise<CrumbSession | null> {
  try {
    // Any Yahoo page sets the consent/session cookies the API demands; the
    // fc.yahoo.com bounce is the lightest one that does it.
    const seed = await fetch("https://fc.yahoo.com", {
      headers: { "User-Agent": UA },
      redirect: "manual",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    const cookies = (seed.headers.getSetCookie?.() ?? [])
      .map((header) => header.split(";")[0])
      .filter(Boolean);
    if (!cookies.length) return null;
    const cookie = cookies.join("; ");

    const crumbResponse = await fetch("https://query1.finance.yahoo.com/v1/test/getcrumb", {
      headers: { "User-Agent": UA, Cookie: cookie },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!crumbResponse.ok) return null;
    const crumb = (await crumbResponse.text()).trim();
    if (!crumb || crumb.length > 64 || /[<>{}\s]/.test(crumb)) return null;

    return { cookie, crumb, at: Date.now() };
  } catch (error) {
    console.warn("[global] Yahoo crumb handshake failed:", error);
    return null;
  }
}

async function getCrumbSession(force = false): Promise<CrumbSession | null> {
  if (!force && crumbSession && Date.now() - crumbSession.at < CRUMB_TTL_MS) {
    return crumbSession;
  }
  crumbSession = await fetchCrumbSession();
  return crumbSession;
}

/* --------------------------- quote fetch -------------------------- */

type V7Quote = {
  symbol?: string;
  longName?: string;
  shortName?: string;
  regularMarketPrice?: number;
  regularMarketChangePercent?: number;
  marketCap?: number;
  fullExchangeName?: string;
  exchange?: string;
  currency?: string;
};

async function fetchV7Quotes(session: CrumbSession): Promise<V7Quote[] | null> {
  const url = new URL(QUOTE_URL);
  url.searchParams.set("symbols", STOCK_CANDIDATES.join(","));
  url.searchParams.set("crumb", session.crumb);

  const response = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json", Cookie: session.cookie },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  if (!response.ok) {
    console.warn(`[global] Yahoo v7 quote returned ${response.status}`);
    return null;
  }
  const body = (await response.json()) as { quoteResponse?: { result?: V7Quote[] } };
  return body.quoteResponse?.result ?? null;
}

type SummaryPrice = {
  regularMarketPrice?: { raw?: number };
  regularMarketChangePercent?: { raw?: number };
  marketCap?: { raw?: number };
  exchangeName?: string;
  shortName?: string;
  longName?: string;
  currency?: string;
};

/** v10 fallback for one symbol, used only when v7 gave it no market cap. */
async function fetchV10Quote(session: CrumbSession, ticker: string): Promise<V7Quote | null> {
  try {
    const url = new URL(`${SUMMARY_URL}/${encodeURIComponent(ticker)}`);
    url.searchParams.set("modules", "price");
    url.searchParams.set("crumb", session.crumb);

    const response = await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json", Cookie: session.cookie },
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
    if (!response.ok) return null;

    const body = (await response.json()) as {
      quoteSummary?: { result?: Array<{ price?: SummaryPrice }> };
    };
    const price = body.quoteSummary?.result?.[0]?.price;
    if (!price || typeof price.marketCap?.raw !== "number") return null;

    return {
      symbol: ticker,
      longName: price.longName,
      shortName: price.shortName,
      regularMarketPrice: price.regularMarketPrice?.raw,
      regularMarketChangePercent:
        typeof price.regularMarketChangePercent?.raw === "number"
          ? price.regularMarketChangePercent.raw * 100
          : undefined,
      marketCap: price.marketCap.raw,
      fullExchangeName: price.exchangeName,
      currency: price.currency,
    };
  } catch {
    return null;
  }
}

function toGlobalStock(quote: V7Quote): GlobalStock | null {
  const ticker = quote.symbol?.toUpperCase();
  if (!ticker) return null;
  if (typeof quote.marketCap !== "number" || !Number.isFinite(quote.marketCap) || quote.marketCap <= 0) {
    return null;
  }
  return {
    ticker,
    name: quote.longName ?? quote.shortName ?? FALLBACK_NAMES[ticker] ?? ticker,
    exchange: displayExchange(quote.fullExchangeName, quote.exchange),
    price: typeof quote.regularMarketPrice === "number" && Number.isFinite(quote.regularMarketPrice) ? quote.regularMarketPrice : null,
    changePct: typeof quote.regularMarketChangePercent === "number" && Number.isFinite(quote.regularMarketChangePercent) ? quote.regularMarketChangePercent : null,
    marketCap: quote.marketCap,
    currency: quote.currency ?? "USD",
    logoUrl: logoUrlFor(ticker),
  };
}

let stocksCache: { at: number; result: GlobalStocksResult } | null = null;

export async function getGlobalTopStocks(): Promise<GlobalStocksResult> {
  if (stocksCache && Date.now() - stocksCache.at < BOARD_TTL_MS) {
    return stocksCache.result;
  }

  const empty: GlobalStocksResult = { rows: [], tracked: STOCK_CANDIDATES.length, fetchedAt: Date.now() };
  const lastGood = () => {
    const last = recallLastGood<GlobalStocksResult>("global-stocks");
    return last ? { ...last.value, stale: true, staleAt: last.storedAt } : empty;
  };
  const session = await getCrumbSession();
  if (!session) return lastGood();

  let quotes = await fetchV7Quotes(session);
  if (!quotes) {
    // A stale crumb answers 401 — refresh the handshake once and retry.
    const refreshed = await getCrumbSession(true);
    if (refreshed) quotes = await fetchV7Quotes(refreshed);
  }
  if (!quotes) return lastGood();

  const byTicker = new Map(quotes.map((quote) => [quote.symbol?.toUpperCase(), quote]));
  const usableSession = crumbSession ?? session;

  const stocks: GlobalStock[] = [];
  for (const ticker of STOCK_CANDIDATES) {
    let quote = byTicker.get(ticker) ?? null;
    if (!quote || typeof quote.marketCap !== "number") {
      quote = (await fetchV10Quote(usableSession, ticker)) ?? quote;
    }
    const stock = quote ? toGlobalStock(quote) : null;
    if (stock) stocks.push(stock);
  }

  stocks.sort((a, b) => b.marketCap - a.marketCap);

  const result: GlobalStocksResult = {
    rows: stocks.slice(0, 10),
    tracked: STOCK_CANDIDATES.length,
    fetchedAt: Date.now(),
  };
  if (!result.rows.length) return lastGood();
  stocksCache = { at: result.fetchedAt, result };
  rememberLastGood("global-stocks", result);
  return result;
}
