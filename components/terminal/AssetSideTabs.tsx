"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, Flame } from "lucide-react";
import { CompanyLogo } from "./CompanyLogo";
import { directionClass, formatPct, formatPrice } from "@/lib/format";
import type { TrendingStock } from "@/lib/market-data/trending";

export function AssetSideTabs({ bidOffer, trending }: { bidOffer: ReactNode; trending: TrendingStock[] }) {
  const [tab, setTab] = useState<"bid" | "trending">("bid");
  const [collapsed, setCollapsed] = useState(false);
  const btn = (active: boolean) => `min-h-10 px-3 text-xs font-bold uppercase tracking-wider transition-colors ${active ? "bg-panel text-amber shadow-[inset_0_-2px_0_0_var(--color-amber)]" : "text-ink hover:text-ink-hi"}`;
  return <section className="flex h-full min-w-0 flex-col bg-panel">
    <header className="flex min-w-0 items-center gap-1 border-b border-rule bg-panel-hi px-2">
      <button type="button" onClick={() => { setTab("bid"); setCollapsed(false); }} aria-pressed={tab === "bid"} className={btn(tab === "bid")}>Bid / Offer</button>
      <button type="button" onClick={() => { setTab("trending"); setCollapsed(false); }} aria-pressed={tab === "trending"} className={`${btn(tab === "trending")} inline-flex items-center gap-1.5`}><Flame className="h-3.5 w-3.5" aria-hidden="true" />Trending</button>
      <button type="button" onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed} aria-label={collapsed ? "Buka panel kanan" : "Tutup panel kanan"} title="Collapse" className="ml-auto grid h-9 w-9 shrink-0 place-items-center text-dim hover:text-amber">{collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}</button>
    </header>
    {!collapsed && (tab === "bid" ? <div className="min-w-0">{bidOffer}</div> : <div className="min-w-0">
      <p className="border-b border-rule px-4 py-2 text-micro uppercase tracking-wider text-dim">Top 10 Trending · peringkat volume harian · data tertunda</p>
      {trending.length ? <ol>{trending.slice(0, 10).map((s, i) => <li key={s.code} className="border-b border-rule/50 last:border-0"><Link href={`/asset/${s.code}`} className="grid min-w-0 grid-cols-[auto_auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 hover:bg-panel-hi"><span className="w-6 text-right text-micro tabular-nums text-amber">#{i + 1}</span><CompanyLogo code={s.code} logoUrl={s.logoUrl} /><span className="min-w-0"><span className="block text-xs font-bold text-ink-hi">{s.code}</span><span className="block truncate text-micro text-dim" title={s.name}>{s.name}</span></span><span className="text-right"><span className={`block text-xs font-bold tabular-nums ${directionClass(s.changes.day)}`}>{formatPct(s.changes.day)}</span><span className="block text-micro tabular-nums text-dim">{formatPrice(s.lastPrice)}</span></span></Link></li>)}</ol> : <p className="p-4 text-xs text-dim">Peringkat trending belum tersedia.</p>}
    </div>)}
  </section>;
}
