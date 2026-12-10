import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { fmtDate, fmtProceeds } from "@/components/terminal/EIpo";
import { BiggestIpos, type BiggestIpoRow } from "@/components/terminal/BiggestIpos";
import { EIPO_ABOUT, PAST_IPOS_ALL } from "@/lib/e-ipo";
import { BIGGEST_IPOS } from "@/lib/biggest-ipos";
import { getCompanyCatalogEntry } from "@/lib/company-catalog";

export const metadata: Metadata = { title: "Sejarah E-IPO — IDX Terminal" };
export const dynamic = "force-dynamic";

export default async function EIpoSejarahPage() {
  await requireUser();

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
      <Panel title="Sejarah E-IPO" meta="IPO terbesar & asal-usul e-IPO" bodyClassName="px-4 py-3">
        <Link href="/e-ipo" className="text-xs font-semibold text-amber hover:underline">
          ← Kembali ke E-IPO
        </Link>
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
    </div>
  );
}
