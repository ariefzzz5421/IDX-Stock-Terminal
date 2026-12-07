import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { IpoSummaryStrip, UpcomingIpoBoard, YearlySummaryTable } from "@/components/terminal/EIpo";
import { EIpoBoard } from "@/components/terminal/EIpoBoard";
import { EIPO_ABOUT, PAST_IPOS_ALL, UPCOMING_IPOS, getPastIpoRows } from "@/lib/e-ipo";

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

      <Panel title="Tentang e-IPO" meta={`Diluncurkan ${EIPO_ABOUT.launchedLabel}`} bodyClassName="px-4 py-4">
        <p className="max-w-4xl text-sm leading-relaxed text-ink">{EIPO_ABOUT.text}</p>
        <ol className="mt-4 grid gap-px bg-rule sm:grid-cols-2 xl:grid-cols-5">
          {EIPO_ABOUT.flow.map((item, idx) => (
            <li key={item.step} className="bg-panel px-3 py-3">
              <p className="font-display text-xs font-bold uppercase tracking-[0.08em] text-amber">
                {idx + 1}. {item.step}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-ink">{item.desc}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-4 flex flex-col gap-1">
          {EIPO_ABOUT.sources.map((source) => (
            <li key={source} className="text-xs leading-relaxed text-dim">· {source}</li>
          ))}
        </ul>
      </Panel>

      <Panel title="IPO Terdaftar" meta="2020 – 2026 · harga kini live" bodyClassName="">
        <EIpoBoard rows={rows} />
      </Panel>
    </div>
  );
}
