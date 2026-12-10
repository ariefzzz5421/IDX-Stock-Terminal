import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { getGlobalAsset } from "@/lib/global-assets";

const RANGES: Record<string, { range: string; interval: string }> = {
  "1M": { range: "1mo", interval: "1d" },
  "6M": { range: "6mo", interval: "1d" },
  "1Y": { range: "1y", interval: "1d" },
  "5Y": { range: "5y", interval: "1wk" },
  MAX: { range: "max", interval: "1mo" },
};

/** Price history for a /global/[slug] asset, from Yahoo Finance v8 chart. */
export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Belum masuk." }, { status: 401 });
  const params = new URL(request.url).searchParams;
  const asset = getGlobalAsset(params.get("slug") ?? "");
  const rangeKey = params.get("range") ?? "1Y";
  const range = RANGES[rangeKey];
  if (!asset || !range) return NextResponse.json({ error: "Aset tidak dikenal." }, { status: 404 });

  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(asset.symbol)}?range=${range.range}&interval=${range.interval}`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
        next: { revalidate: 900 },
        signal: AbortSignal.timeout(10_000),
      },
    );
    if (!response.ok) throw new Error(`Yahoo ${response.status}`);
    const body = await response.json();
    const result = body?.chart?.result?.[0];
    const timestamps: number[] = result?.timestamp ?? [];
    const closes: (number | null)[] = result?.indicators?.quote?.[0]?.close ?? [];
    const points = timestamps
      .map((t, i) => ({ t: t * 1000, close: closes[i] }))
      .filter((p): p is { t: number; close: number } => typeof p.close === "number");
    return NextResponse.json({
      symbol: asset.symbol,
      currency: result?.meta?.currency ?? "USD",
      price: result?.meta?.regularMarketPrice ?? points.at(-1)?.close ?? null,
      points,
    });
  } catch (error) {
    console.error("[global/chart] unavailable:", error);
    return NextResponse.json({ error: "Data chart tidak tersedia." }, { status: 502 });
  }
}
