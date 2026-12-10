import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import Link from "next/link";
import { IpoSummaryStrip, UpcomingIpoBoard, YearlySummaryTable } from "@/components/terminal/EIpo";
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


  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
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
