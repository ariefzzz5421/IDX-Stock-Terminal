import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { GlobalIndexCard, GlobalStockBoard } from "@/components/terminal/GlobalMarket";
import { getGlobalIndices, getGlobalTopStocks } from "@/lib/market-data/global";

export const metadata: Metadata = { title: "Global — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// freshness for this page's data is governed by the 300s caches inside
// lib/market-data/global.ts, the same pattern lib/foreign-flow.ts uses.
export const dynamic = "force-dynamic";

const AS_OF_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export default async function GlobalPage() {
  await requireUser();

  const [indices, stocks] = await Promise.all([getGlobalIndices(), getGlobalTopStocks()]);
  const openCount = indices.filter((index) => index.session.open).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel
        title="Global indices"
        meta={`Top 5 world benchmarks · ${openCount} of 5 sessions open`}
        bodyClassName=""
      >
        <div className="grid grid-cols-1 gap-px bg-rule sm:grid-cols-2 xl:grid-cols-5">
          {indices.map((index) => (
            <GlobalIndexCard key={index.symbol} index={index} />
          ))}
        </div>
        <p className="border-t border-rule bg-panel-hi px-4 py-2 text-micro leading-relaxed text-dimmer">
          Level dan perubahan dari Yahoo Finance (chart harian 1 bulan). Status sesi dihitung dari
          jam bursa lokal Senin–Jumat; kalender libur bursa tidak diterapkan.
        </p>
      </Panel>

      <Panel
        title="Top 10 by market cap"
        meta={`Global stocks · top 10 of ${stocks.tracked} tracked · ranked by market cap`}
        bodyClassName=""
      >
        <GlobalStockBoard rows={stocks.rows} />
        <p className="border-t border-rule bg-panel-hi px-4 py-2 text-micro leading-relaxed text-dimmer">
          Source: Yahoo Finance · Ranked by market cap · Prices in USD · Data as of{" "}
          {AS_OF_FORMAT.format(stocks.fetchedAt)} WIB (fetch time). Quotes may be delayed by the
          provider.
        </p>
      </Panel>
    </div>
  );
}
