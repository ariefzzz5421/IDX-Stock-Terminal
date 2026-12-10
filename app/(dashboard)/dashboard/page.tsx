import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { StockTable } from "@/components/terminal/StockTable";
import { ExpandableBoard, MarketBoard } from "@/components/terminal/MarketBoard";
import { ResizableSplit } from "@/components/terminal/ResizableSplit";
import { MarketVolumeTape } from "@/components/terminal/MarketVolumeTape";
import { GlobalTape } from "@/components/terminal/GlobalTape";
import { getGlobalTape } from "@/lib/market-data/global-tape";
import { getMarketActivity } from "@/lib/market-data/trending";
import { getUiLanguage, uiCopy } from "@/lib/ui-language";
import { snapshotBoards, withMarketSnapshot } from "@/lib/market-data/boards";
import {
  boardCounts,
  mostActiveByVolume,
  topGainers,
  topLosers,
  watchlistRows,
} from "@/lib/stocks";

export const metadata: Metadata = { title: "Dashboard — IDX Terminal" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const language = await getUiLanguage();
  const copy = uiCopy[language];
  const user = await requireUser();
  const [watchlist, gainers, losers, active, counts, activity, globalTape] = await Promise.all([
    watchlistRows(user.id),
    topGainers(10),
    topLosers(10),
    mostActiveByVolume(10),
    boardCounts(),
    getMarketActivity(),
    getGlobalTape(),
  ]);
  const snapshot = snapshotBoards(activity);
  const hasSnapshot = activity.allStocks.length > 0;
  const fetchedLabel = activity.fetchedAt
    ? new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(activity.fetchedAt)) + " WIB"
    : "N/D";
  const snapshotMeta = hasSnapshot ? `TradingView · delayed · snapshot diproses ${fetchedLabel} (bukan waktu transaksi)` : copy.stored;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
    <GlobalTape quotes={globalTape} />
    <MarketVolumeTape stocks={activity.byVolume} />
    <ResizableSplit
      storageKey="dashboard"
      defaultWidth={340}
      leftLabel="watchlist"
      collapseButtonPlacement="panel"
      hideLeftOnPhone
      left={
        <Panel
          title={language === "id" ? "Pantauan" : "Watchlist"}
          className="h-full"
          headerClassName="pr-12"
          meta={
            <Link href="/watchlist" className="whitespace-nowrap hover:text-amber">
              {watchlist.length} {copy.stocks}
            </Link>
          }
        >
          <StockTable
            language={language}
            rows={withMarketSnapshot(watchlist, activity)}
            emptyMessage={copy.watchlistEmpty}
          />
        </Panel>
      }
      right={
        <div className="grid min-h-0 h-full gap-px lg:grid-cols-2 xl:pr-8">
          <Panel title="Top gainers" headerClassName="panel-header-gain">
            <MarketBoard
              language={language}
              emptyMessage={copy.noPrice}
              categories={[
                { id: "gainers", label: "Top Gainers", rows: hasSnapshot ? snapshot.gainers : gainers },
                { id: "losers", label: "Top Losers", rows: hasSnapshot ? snapshot.losers : losers },
                { id: "best-pe", label: "Best PE Ratio", rows: hasSnapshot ? snapshot.bestPe : [], metric: "pe" },
                { id: "most-profitable", label: "Most Profitable Company", rows: hasSnapshot ? snapshot.mostProfitable : [], metric: "profit" },
                { id: "best-earnings", label: "Best Earnings (EPS)", rows: hasSnapshot ? snapshot.bestEarnings : [], metric: "eps" },
              ]}
            />
          </Panel>

          <Panel title="Top losers" headerClassName="panel-header-loss">
            <ExpandableBoard language={language} rows={hasSnapshot ? snapshot.losers : losers} emptyMessage={copy.noPrice} />
          </Panel>

          <Panel title="Top volume" className="lg:col-span-2">
            <ExpandableBoard language={language} rows={hasSnapshot ? snapshot.activeByVolume : active} emptyMessage={copy.noVolume} />
          </Panel>
        </div>
      }
    />
    </div>
  );
}
