import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { GlobalIndexCard, GlobalStockBoard } from "@/components/terminal/GlobalMarket";
import { getGlobalIndices, getGlobalTopStocks } from "@/lib/market-data/global";
import { GlobalTape } from "@/components/terminal/GlobalTape";
import { getGlobalTape } from "@/lib/market-data/global-tape";
import { FeedGuard } from "@/components/terminal/FeedGuard";

export const metadata: Metadata = { title: "Global — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// freshness for this page's data is governed by the 300s caches inside
// lib/market-data/global.ts, the same pattern lib/foreign-flow.ts uses.
export const dynamic = "force-dynamic";

export default async function GlobalPage() {
  await requireUser();

  const [indices, stocks, tape] = await Promise.all([getGlobalIndices(), getGlobalTopStocks(), getGlobalTape()]);
  const openCount = indices.filter((index) => index.session.open).length;
  const hasGlobalData = tape.quotes.length > 0 || indices.some((i) => i.level !== null) || stocks.rows.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <GlobalTape quotes={tape.quotes} />
      <FeedGuard
        feedKey="global-market"
        label="Feed global"
        hasData={hasGlobalData}
        stale={tape.stale || Boolean(stocks.stale)}
        staleAt={tape.staleAt ?? stocks.staleAt}
        snapshot={tape.quotes.slice(0, 5).map((q) => `${q.label}  ${q.price ?? "—"}`)}
      />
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
