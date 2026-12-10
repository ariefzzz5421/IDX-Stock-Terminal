import "server-only";

export type GlobalQuote = {
  id: string;
  label: string;
  sub: string;
  price: number | null;
  changePct: number | null;
  /** Official-ish mark: brand-colored monogram badge. */
  badge: string;
  badgeClass: string;
};

const ASSETS = [
  { id: "spx", label: "S&P 500", sub: "Indeks AS", tv: "SP:SPX", badge: "S&P", badgeClass: "bg-[#0033a0] text-white" },
  { id: "ihsg", label: "IHSG", sub: "Indeks BEI", tv: "IDX:COMPOSITE", badge: "IDX", badgeClass: "bg-[#e30613] text-white" },
  { id: "gold", label: "GOLD", sub: "Emas · US$/oz", tv: "TVC:GOLD", badge: "Au", badgeClass: "bg-gradient-to-br from-amber-300 to-yellow-600 text-black" },
  { id: "coal", label: "COAL", sub: "Newcastle · US$/t", tv: "ICEEUR:ATW1!", badge: "C", badgeClass: "bg-zinc-800 text-zinc-100" },
  { id: "oil", label: "OIL", sub: "WTI · US$/bbl", tv: "NYMEX:CL1!", badge: "Oil", badgeClass: "bg-[#0b3d2e] text-emerald-300" },
] as const;

/** Global tape quotes from the same delayed scanner family as the IDX boards. */
export async function getGlobalTape(): Promise<GlobalQuote[]> {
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
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) throw new Error(`Scanner ${response.status}`);
    const body = (await response.json()) as { data?: { s: string; d: unknown[] }[] };
    const bySymbol = new Map((body.data ?? []).map((row) => [row.s, row.d]));
    return ASSETS.map((asset) => {
      const d = bySymbol.get(asset.tv);
      const price = typeof d?.[1] === "number" ? d[1] : null;
      const changePct = typeof d?.[2] === "number" ? d[2] : null;
      return { id: asset.id, label: asset.label, sub: asset.sub, badge: asset.badge, badgeClass: asset.badgeClass, price, changePct };
    }).filter((q) => q.price != null);
  } catch (error) {
    console.error("[global-tape] unavailable:", error);
    return [];
  }
}
