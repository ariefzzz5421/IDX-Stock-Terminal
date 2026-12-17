import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { GlobalIndexCard, GlobalStockBoard } from "@/components/terminal/GlobalMarket";
import { getGlobalIndices, getGlobalTopStocks } from "@/lib/market-data/global";
import { GlobalTape } from "@/components/terminal/GlobalTape";
import { getGlobalTape } from "@/lib/market-data/global-tape";

export const metadata: Metadata = { title: "Global — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// freshness for this page's data is governed by the 300s caches inside
// lib/market-data/global.ts, the same pattern lib/foreign-flow.ts uses.
export const dynamic = "force-dynamic";

export default async function GlobalPage() {
  await requireUser();

  const [indices, stocks, globalTape] = await Promise.all([getGlobalIndices(), getGlobalTopStocks(), getGlobalTape()]);
  const openCount = indices.filter((index) => index.session.open).length;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <GlobalTape quotes={globalTape} />
      <Panel
        title="Global indices"
        meta={`Top 10 world benchmarks · ${openCount} of ${indices.length} sessions open`}
        bodyClassName=""
      >
        <div className="grid grid-cols-1 gap-px bg-rule sm:grid-cols-2 xl:grid-cols-5">
          {indices.map((index) => (
            <GlobalIndexCard key={index.symbol} index={index} />
          ))}
        </div>
      </Panel>

      <Panel
        title="Top 10 by market cap"
        meta={`Global stocks · top 10 of ${stocks.tracked} tracked · ranked by market cap`}
        bodyClassName=""
      >
        <GlobalStockBoard rows={stocks.rows} />
      </Panel>
    </div>
  );
}
