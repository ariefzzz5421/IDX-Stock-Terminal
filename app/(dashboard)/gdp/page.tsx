import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { getGdpData } from "@/lib/gdp";

export const metadata: Metadata = { title: "GDP — IDX Terminal" };
export const dynamic = "force-dynamic";

const USD_T = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });
const USD_FULL = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function fmtGdp(value: number): string {
  return value >= 1e12
    ? `US$ ${USD_T.format(value / 1e12)} T`
    : `US$ ${USD_T.format(value / 1e9)} M`;
}
function fmtGrowth(value: number | null): string {
  return value == null ? "—" : `${value >= 0 ? "+" : ""}${value.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`;
}

export default async function GdpPage() {
  await requireUser();
  const data = await getGdpData();

  if (!data || !data.indonesia) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-px">
        <Panel title="GDP" bodyClassName="px-4 py-6">
          <p className="text-sm text-dim">Data GDP World Bank sedang tidak tersedia. Coba muat ulang sebentar lagi.</p>
        </Panel>
      </div>
    );
  }

  const idn = data.indonesia;
  const maxHistory = Math.max(...data.indonesiaHistory.map((h) => h.gdp));
  const maxTop = data.top20[0]?.gdp ?? 1;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <div className="arsir-frame">
        <Panel title="🇮🇩 GDP Indonesia" meta={`Highlight · ${data.year}`} titleClassName="text-[13px] font-black tracking-[0.12em]" bodyClassName="px-4 py-4">
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">GDP nominal</p>
              <p className="mt-1 font-display text-4xl font-bold tabular-nums text-ink-hi">{fmtGdp(idn.gdp)}</p>
              <p className="mt-1 text-xs tabular-nums text-dim">US$ {USD_FULL.format(idn.gdp)}</p>
            </div>
            <div>
              <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">Pertumbuhan riil</p>
              <p className={`mt-1 font-display text-3xl font-bold tabular-nums ${(idn.growth ?? 0) >= 0 ? "text-up" : "text-down"}`}>
                {fmtGrowth(idn.growth)}
              </p>
              <p className="mt-1 text-xs text-dim">year-on-year {data.year}</p>
            </div>
            <div>
              <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">Peringkat dunia</p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums text-amber">#{idn.rank}</p>
              <p className="mt-1 text-xs text-dim">dari ekonomi yang melaporkan</p>
            </div>
            <div>
              <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">GDP per kapita</p>
              <p className="mt-1 font-display text-3xl font-bold tabular-nums text-ink-hi">
                {idn.perCapita != null ? `US$ ${USD_FULL.format(idn.perCapita)}` : "—"}
              </p>
              <p className="mt-1 text-xs text-dim">per penduduk {data.year}</p>
            </div>
          </div>

          <div className="mt-5 border-t border-rule pt-4">
            <p className="font-display text-[11px] font-black uppercase tracking-[0.1em] text-dim">
              GDP Indonesia {data.indonesiaHistory[0]?.year}–{data.year}
            </p>
            <div className="mt-3 flex h-28 items-end gap-1">
              {data.indonesiaHistory.map((h) => (
                <div key={h.year} className="group flex min-w-0 flex-1 flex-col items-center gap-1" title={`${h.year}: ${fmtGdp(h.gdp)} · tumbuh ${fmtGrowth(h.growth)}`}>
                  <div
                    className={`w-full transition-all group-hover:brightness-125 ${h.year === data.year ? "bg-gradient-to-t from-amber to-rose-400" : "bg-gradient-to-t from-cyan-600/70 to-cyan-400/70"}`}
                    style={{ height: `${Math.max(4, (h.gdp / maxHistory) * 100)}%` }}
                  />
                  <span className="text-[9px] tabular-nums text-dim">{String(h.year).slice(2)}</span>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <Panel title="Top 20 GDP Dunia" meta={`${data.year} · nominal US$`} bodyClassName="">
        <ol>
          {data.top20.map((country, index) => {
            const isIdn = country.code === "IDN";
            return (
              <li
                key={country.code}
                className={`flex items-center gap-3 border-b border-rule/60 px-4 py-2.5 last:border-0 ${isIdn ? "bg-amber/10 shadow-[inset_3px_0_0_0_var(--color-amber)]" : ""}`}
              >
                <span className={`w-7 shrink-0 text-right font-display text-sm font-bold tabular-nums ${isIdn ? "text-amber" : "text-dim"}`}>{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-bold ${isIdn ? "text-amber" : "text-ink-hi"}`}>
                    {country.name} {isIdn ? "🇮🇩" : ""}
                    <span className="ml-2 text-[11px] font-semibold uppercase tracking-wide text-dim">{country.code}</span>
                  </p>
                  <div className="mt-1 h-1.5 w-full bg-rule/50">
                    <div
                      className={`h-full ${isIdn ? "bg-gradient-to-r from-amber to-rose-400" : "bg-gradient-to-r from-cyan-600 to-cyan-400"}`}
                      style={{ width: `${Math.max(1, (country.gdp / maxTop) * 100)}%` }}
                    />
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-display text-base font-bold tabular-nums text-ink-hi">{fmtGdp(country.gdp)}</p>
                  <p className={`text-[11px] font-semibold tabular-nums ${(country.growth ?? 0) >= 0 ? "text-up" : "text-down"}`}>
                    {fmtGrowth(country.growth)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        {idn.rank > 20 ? (
          <p className="border-t border-rule px-4 py-3 text-xs text-dim">
            Indonesia berada di peringkat <strong className="text-amber">#{idn.rank}</strong> dunia ({fmtGdp(idn.gdp)}, tumbuh {fmtGrowth(idn.growth)}).
          </p>
        ) : null}
      </Panel>

      <Panel title="Sumber" bodyClassName="px-4 py-3">
        <ul className="flex flex-col gap-1 text-xs leading-relaxed text-dim">
          <li>
            · Data yang sama dengan{" "}
            <a href="https://gdp-observatory.vercel.app" target="_blank" rel="noopener noreferrer" className="font-bold text-cyan hover:underline">
              GDP Observatory
            </a>{" "}
            — jelajahi sejarah 125+ tahun, perbandingan negara, dan peringkat lengkap di sana.
          </li>
          <li>
            · World Bank, World Development Indicators: GDP nominal (NY.GDP.MKTP.CD), pertumbuhan riil
            (NY.GDP.MKTP.KD.ZG), GDP per kapita (NY.GDP.PCAP.CD)
            {data.sourceUpdated ? ` · diperbarui ${data.sourceUpdated}` : ""}.
          </li>
          <li>· Peringkat memakai tahun terbaru dengan cakupan luas ({data.year}); agregat kawasan/kelompok pendapatan tidak dihitung sebagai negara.</li>
        </ul>
      </Panel>
    </div>
  );
}
