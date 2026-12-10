import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import Link from "next/link";
import { IpoSummaryStrip, LiveIpoBoard, UpcomingIpoBoard, YearlySummaryTable, liveIpos } from "@/components/terminal/EIpo";
import { EIpoBoard } from "@/components/terminal/EIpoBoard";
import { PAST_IPOS_ALL, UPCOMING_IPOS, getPastIpoRows } from "@/lib/e-ipo";

export const metadata: Metadata = { title: "E-IPO — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// the dataset is curated in lib/e-ipo.ts + lib/e-ipo-data.ts (2020–2026) and
// live prices come from Yahoo Finance in bulk.
export const dynamic = "force-dynamic";

export default async function EIpoPage() {
  await requireUser();

  const rows = await getPastIpoRows();


  const hasLive = liveIpos(UPCOMING_IPOS).length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      {hasLive ? (
        <div className="arsir-frame">
          <Panel title="E-IPO Live" meta="Sedang berjalan" titleClassName="text-[13px] font-black tracking-[0.12em]" bodyClassName="">
            <LiveIpoBoard ipos={UPCOMING_IPOS} />
          </Panel>
        </div>
      ) : null}

      <Panel title="E-IPO" meta={`2020 – 2026 · ${PAST_IPOS_ALL.length} IPO tercatat`} bodyClassName="">
        <IpoSummaryStrip />
      </Panel>

      <Panel title="Ringkasan per tahun" meta="Jumlah IPO & dana terhimpun" bodyClassName="">
        <YearlySummaryTable />
      </Panel>


      <Panel title="IPO Mendatang" meta="e-IPO · BEI" bodyClassName="">
        <UpcomingIpoBoard ipos={UPCOMING_IPOS} />
      </Panel>


      <Panel title="Sejarah E-IPO" meta="IPO terbesar sepanjang sejarah BEI & asal-usul e-IPO" bodyClassName="px-4 py-3">
        <Link href="/e-ipo/sejarah" className="text-xs font-semibold text-amber hover:underline">
          Buka halaman Sejarah E-IPO →
        </Link>
      </Panel>

      <Panel title="IPO Terdaftar" meta="2020 – 2026 · harga kini live" bodyClassName="">
        <EIpoBoard rows={rows} />
      </Panel>
    </div>
  );
}
