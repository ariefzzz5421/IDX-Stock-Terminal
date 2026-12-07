import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { SejarahExplorer } from "@/components/terminal/SejarahExplorer";
import { HISTORY_EVENTS, getIhsgMonthlySeries, monthClose } from "@/lib/idx-history";
import { SID_SERIES, type SejarahEventView } from "@/lib/idx-history-data";
import { SidChart } from "@/components/terminal/SidChart";

export const metadata: Metadata = { title: "Sejarah — IDX Terminal" };
// Every dashboard page is force-dynamic (the layout's session is per-request);
// the monthly series is memoised for an hour inside lib/idx-history.ts.
export const dynamic = "force-dynamic";

const LEVEL_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DATE_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });

export default async function SejarahPage() {
  await requireUser();

  const points = await getIhsgMonthlySeries();
  const events: SejarahEventView[] = HISTORY_EVENTS.map((event) => {
    const close = monthClose(points, event.date);
    return { ...event, markerTime: close?.time ?? null, monthValue: close?.value ?? null };
  });
  const lastPoint = points[points.length - 1] ?? null;
  const athEvent = HISTORY_EVENTS.find((event) => event.date === "2026-01-20");

  const stats: { label: string; value: string; sub: string }[] = [
    { label: "Bursa pertama", value: "1912", sub: "Batavia · Vereniging voor de Effectenhandel" },
    { label: "Basis IHSG", value: "100", sub: "10 Ags 1982 · 13 saham tercatat" },
    {
      label: "Rekor tertinggi (ATH)",
      value: athEvent?.ihsg != null ? LEVEL_FMT.format(athEvent.ihsg) : "—",
      sub: "penutupan 20 Jan 2026",
    },
    {
      label: "Penutupan terakhir",
      value: lastPoint ? LEVEL_FMT.format(lastPoint.value) : "—",
      sub: lastPoint ? DATE_FMT.format(new Date(`${lastPoint.time}T12:00:00+07:00`)) : "seri tidak tersedia",
    },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel
        title="Sejarah Bursa Efek Indonesia"
        meta={`1912 – 2026 · ${HISTORY_EVENTS.length} peristiwa`}
        bodyClassName=""
      >
        <div className="grid grid-cols-2 gap-px bg-rule xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-panel px-4 py-3">
              <p className="text-micro font-semibold uppercase tracking-[0.1em] text-dim">{stat.label}</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-ink-hi">{stat.value}</p>
              <p className="mt-0.5 text-[11px] text-ink">{stat.sub}</p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="IHSG & peristiwa besar"
        meta="Penutupan bulanan · Apr 1990 – sekarang"
        bodyClassName=""
      >
        <SejarahExplorer points={points} events={events} />
      </Panel>

      <Panel
        title="Investor pasar modal (SID)"
        meta={`Akhir tahun · KSEI · ${SID_SERIES[0].year} – ${SID_SERIES[SID_SERIES.length - 1].year}`}
        bodyClassName=""
      >
        <SidChart />
        <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-dim">
          SID (Single Investor Identification) diwajibkan sejak Februari 2012 berdasarkan Peraturan Bapepam-LK V.D.3;
          satu investor dihitung satu kali walau memegang beberapa jenis aset. Angka 2025 adalah publikasi KSEI
          ±20,32 juta per 29 Des 2025 — angka eksaknya belum diterbitkan. Sumber: KSEI, Statistik Pasar Modal
          Indonesia & siaran pers akhir tahun.
        </p>
      </Panel>
    </div>
  );
}
