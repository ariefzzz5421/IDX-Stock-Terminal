import { getIhsgQuote } from "@/lib/market-data/ihsg";

export async function GET() {
  const quote = await getIhsgQuote();
  if (!quote) {
    // Errors are never cached: a cached 503 would keep the badge blank
    // long after the upstream recovers.
    return Response.json(
      { error: "IHSG quote unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
  return Response.json(quote, {
    headers: quote.stale
      ? { "Cache-Control": "no-store", "X-Feed-Stale": "1" }
      : { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=30" },
  });
}
