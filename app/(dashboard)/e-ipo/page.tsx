import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { IpoSummaryStrip, UpcomingIpoBoard, YearlySummaryTable, fmtDate, fmtProceeds } from "@/components/terminal/EIpo";
import { EIpoBoard } from "@/components/terminal/EIpoBoard";
import { BiggestIpos, type BiggestIpoRow } from "@/components/terminal/BiggestIpos";
import { EIPO_ABOUT, PAST_IPOS_ALL, UPCOMING_IPOS, getPastIpoRows } from "@/lib/e-ipo";
import { BIGGEST_IPOS } from "@/lib/biggest-ipos";
import { getCompanyCatalogEntry } from "@/lib/company-catalog";

export const metadata: Metadata = { title: "E-IPO — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// the dataset is curated in lib/e-ipo.ts + lib/e-ipo-data.ts (2020–2026) and
// live prices come from Yahoo Finance in bulk.
export const dynamic = "force-dynamic";

export default async function EIpoPage() {
  await requireUser();

  const rows = await getPastIpoRows();

  const inDataset = new Set(PAST_IPOS_ALL.map((ipo) => ipo.ticker));
  const biggestRows: BiggestIpoRow[] = BIGGEST_IPOS.map((ipo, idx) => ({
    rank: idx + 1,
    ticker: ipo.ticker,
    company: ipo.company,
    dateLabel: ipo.listingDate ? fmtDate(ipo.listingDate) : String(ipo.listingYear),
    proceedsLabel: fmtProceeds(ipo.proceeds),
    basis: ipo.basis,
    href: inDataset.has(ipo.ticker)
      ? `/e-ipo/${ipo.ticker}`
      : getCompanyCatalogEntry(ipo.ticker)
        ? `/asset/${ipo.ticker}`
        : null,
  }));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel title="E-IPO" meta={`2020 – 2026 · ${PAST_IPOS_ALL.length} IPO tercatat`} bodyClassName="">
        <IpoSummaryStrip />
      </Panel>

      <Panel title="Ringkasan per tahun" meta="Jumlah IPO & dana terhimpun" bodyClassName="">
        <YearlySummaryTable />
      </Panel>

      <div className="arsir-frame">
        <Panel title="IPO Terbesar Sepanjang Sejarah BEI" meta="Top 50 · semua era · nominal" titleClassName="text-[13px] font-black tracking-[0.12em]" bodyClassName="">
          <BiggestIpos rows={biggestRows} />
          <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-dim">
            Peringkat berdasarkan total nilai penawaran saat IPO (saham baru + divestasi + greenshoe terealisasi, sesuai
            basis di tiap baris), nominal — tidak disesuaikan inflasi, jadi IPO era lama tampak lebih kecil dari nilai
            ekonominya. Peringkat 50 indikatif: TBIG terpaut kurang dari Rp0,5 miliar dari BJTM. Sumber: prospektus,
            laporan tahunan & realisasi dana emiten, statistik OJK/IDX, dan pemberitaan kontemporer.
          </p>
        </Panel>
      </div>

      <Panel title="IPO Mendatang" meta="e-IPO · BEI" bodyClassName="">
        <UpcomingIpoBoard ipos={UPCOMING_IPOS} />
      </Panel>

      <div className="arsir-frame">
      <Panel title="Tentang e-IPO" meta={`Diluncurkan ${EIPO_ABOUT.launchedLabel}`} titleClassName="text-[13px] font-black tracking-[0.12em]" bodyClassName="px-4 py-4">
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
      </div>

      <Panel title="IPO Terdaftar" meta="2020 – 2026 · harga kini live" bodyClassName="">
        <EIpoBoard rows={rows} />
      </Panel>
    </div>
  );
}
