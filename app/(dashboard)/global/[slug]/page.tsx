import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { GlobalAssetChart } from "@/components/terminal/GlobalAssetChart";
import { GLOBAL_ASSETS, getGlobalAsset } from "@/lib/global-assets";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const asset = getGlobalAsset((await params).slug);
  return { title: asset ? `${asset.name} — IDX Terminal` : "Global — IDX Terminal" };
}

export default async function GlobalAssetPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireUser();
  const asset = getGlobalAsset((await params).slug);
  if (!asset) notFound();
  const others = GLOBAL_ASSETS.filter((a) => a.kind === asset.kind && a.slug !== asset.slug);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel
        title={asset.name}
        meta={`${asset.symbol} · ${asset.kind === "index" ? "Indeks" : "Saham global"}`}
        titleClassName="text-[13px] font-black tracking-[0.12em]"
        bodyClassName="px-4 py-4"
      >
        <Link href="/global" className="mb-3 inline-flex min-h-8 items-center gap-1 border border-rule px-2 text-[11px] font-bold text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">
          ← Kembali
        </Link>
        <div className="flex items-start gap-4">
          {asset.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={asset.logoUrl} alt={`Logo ${asset.name}`} width={56} height={56} className="h-14 w-14 shrink-0 border border-rule bg-white object-contain p-1" />
          ) : asset.flag ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`https://flagcdn.com/w160/${asset.flag}.png`} alt="" width={64} height={44} className="h-11 w-16 shrink-0 border border-rule object-cover" />
          ) : null}
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-ink-hi">{asset.name}</h1>
            <p className="mt-1 text-sm text-dim">
              {asset.kind === "index" ? "Diluncurkan" : "Didirikan"} <strong className="text-amber">{asset.founded}</strong> · {asset.origin}
            </p>
          </div>
        </div>
        <div className="mt-5 border-t border-rule pt-4">
          <GlobalAssetChart slug={asset.slug} />
        </div>
      </Panel>

      <Panel title="Tentang" bodyClassName="px-4 py-4">
        <p className="max-w-3xl text-sm leading-relaxed text-ink">{asset.summary}</p>
        <dl className="mt-4 grid grid-cols-2 gap-px bg-rule sm:grid-cols-4">
          {[
            ["Tahun berdiri", String(asset.founded)],
            ["Umur", `${new Date().getFullYear() - asset.founded} tahun`],
            ["Simbol", asset.symbol],
            ["Jenis", asset.kind === "index" ? "Indeks pasar" : "Perusahaan publik"],
          ].map(([label, value]) => (
            <div key={label} className="bg-panel px-3 py-3">
              <dt className="font-display text-[10px] font-black uppercase tracking-[0.1em] text-dim">{label}</dt>
              <dd className="mt-1 font-display text-base font-bold tabular-nums text-ink-hi">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-[11px] text-dim">Sumber harga &amp; chart: Yahoo Finance (tertunda). Ringkasan perusahaan/indeks disusun dari catatan publik pendiriannya.</p>
      </Panel>

      <Panel title={asset.kind === "index" ? "Indeks global lainnya" : "Saham global lainnya"} bodyClassName="px-4 py-3">
        <div className="flex flex-wrap gap-2">
          {others.map((other) => (
            <Link
              key={other.slug}
              href={`/global/${other.slug}`}
              className="inline-flex min-h-9 items-center gap-2 border border-rule px-3 text-xs font-bold text-ink transition-transform hover:border-amber hover:text-amber active:scale-95"
            >
              {other.flag ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`https://flagcdn.com/w40/${other.flag}.png`} alt="" width={18} height={13} className="h-[13px] w-[18px] object-cover" />
              ) : null}
              {other.name}
            </Link>
          ))}
        </div>
      </Panel>
    </div>
  );
}
