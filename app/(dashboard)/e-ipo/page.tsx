import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { IpoSummaryStrip, PastIpoBoard, UpcomingIpoBoard } from "@/components/terminal/EIpo";
import { UPCOMING_IPOS, getIpoSummary, getPastIpoRows } from "@/lib/e-ipo";

export const metadata: Metadata = { title: "E-IPO — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// the offering dataset is curated in lib/e-ipo.ts and live prices come
// through the market-data provider chain.
export const dynamic = "force-dynamic";

export default async function EIpoPage() {
  await requireUser();

  const summary = getIpoSummary();
  const pastRows = await getPastIpoRows();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel
        title="E-IPO 2026"
        meta={`${summary.listedCount} listing · ${summary.upcomingCount} di antrean e-IPO`}
        bodyClassName=""
      >
        <IpoSummaryStrip summary={summary} />
      </Panel>

      <Panel
        title="Upcoming IPO"
        meta="Antrean portal e-IPO · per 7 Des 2026"
        bodyClassName=""
      >
        <UpcomingIpoBoard rows={UPCOMING_IPOS} />
      </Panel>

      <Panel
        title="Past IPO — 2026"
        meta="Listing sejak 1 Jan 2026 · harga kini dari feed live"
        bodyClassName=""
      >
        <PastIpoBoard rows={pastRows} />
      </Panel>
    </div>
  );
}
