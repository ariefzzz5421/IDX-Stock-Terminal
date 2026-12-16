"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search, ExternalLink } from "lucide-react";
import { DELISTING_ENTRIES, type DelistingType } from "@/lib/delisting-data";
const TYPES: ("Semua"|DelistingType)[] = ["Semua","Voluntary","Forced","Merger","Bankruptcy"];
const TYPE_ID: Record<DelistingType,string> = {Voluntary:"Sukarela",Forced:"Forced",Merger:"Merger",Bankruptcy:"Pailit"};
const TYPE_CLS: Record<DelistingType,string> = {Voluntary:"border-up/50 text-up",Forced:"border-down/50 text-down",Merger:"border-cyan/50 text-cyan",Bankruptcy:"border-amber/60 text-amber"};
function fmtDate(d:string){ if(d.length===4) return d; return new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Jakarta"}).format(new Date(d+"T12:00:00+07:00")); }
export function DelistingExplorer(){
 const [q,setQ]=useState(""); const [type,setType]=useState<(typeof TYPES)[number]>("Semua"); const [decade,setDecade]=useState("Semua");
 const decades=useMemo(()=>["Semua",...Array.from(new Set(DELISTING_ENTRIES.map(e=>`${Math.floor(+e.date.slice(0,4)/10)*10}s`))).sort().reverse()],[ ]);
 const rows=useMemo(()=>DELISTING_ENTRIES.filter(e=>(type==="Semua"||e.type===type)&&(decade==="Semua"||`${Math.floor(+e.date.slice(0,4)/10)*10}s`===decade)&&(e.ticker+" "+e.name).toLowerCase().includes(q.toLowerCase())),[q,type,decade]);
 const years=useMemo(()=>{const m=new Map<string,typeof rows>(); rows.forEach(e=>{const y=e.date.slice(0,4); m.set(y,[...(m.get(y)??[]),e]);}); return [...m.entries()].sort((a,b)=>b[0].localeCompare(a[0]));},[rows]);
 const counts=useMemo(()=>Object.fromEntries(TYPES.slice(1).map(t=>[t,DELISTING_ENTRIES.filter(e=>e.type===t).length])),[]);
 return <div className="min-w-0">
  <div className="grid grid-cols-2 gap-px border-b border-rule bg-rule sm:grid-cols-5">
   <div className="bg-panel px-4 py-3"><p className="font-display text-2xl font-bold tabular-nums text-ink-hi">{DELISTING_ENTRIES.length}</p><p className="text-micro uppercase tracking-wider text-dim">Entri terverifikasi</p></div>
   {TYPES.slice(1).map(t=><div key={t} className="bg-panel px-4 py-3"><p className="font-display text-2xl font-bold tabular-nums text-ink-hi">{counts[t as string]}</p><p className="text-micro uppercase tracking-wider text-dim">{TYPE_ID[t as DelistingType]}</p></div>)}
  </div>
  <div className="flex flex-col gap-2 border-b border-rule px-4 py-3 sm:flex-row sm:flex-wrap sm:items-center">
   <label className="flex min-w-0 flex-1 items-center gap-2 border border-rule-hi bg-void px-3 focus-within:border-amber"><Search className="h-4 w-4 shrink-0 text-amber"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari ticker atau perusahaan" aria-label="Cari delisting" className="min-h-11 min-w-0 flex-1 bg-transparent text-xs text-ink-hi outline-none placeholder:text-dim"/></label>
   <div className="flex flex-wrap gap-1">{TYPES.map(t=><button key={t} onClick={()=>setType(t)} aria-pressed={type===t} className={`min-h-9 px-3 font-display text-xs font-bold ${type===t?"bg-amber text-void":"border border-rule text-dim hover:border-amber hover:text-amber"}`}>{t==="Semua"?"Semua":TYPE_ID[t]}</button>)}</div>
   <select value={decade} onChange={e=>setDecade(e.target.value)} aria-label="Filter dekade" className="min-h-11 border border-rule-hi bg-void px-3 text-xs text-ink-hi">{decades.map(d=><option key={d}>{d}</option>)}</select>
  </div>
  <p className="border-b border-rule px-4 py-2 text-micro text-dim">Cakupan: daftar terverifikasi 2019–2026 + kasus lama bersumber pilihan; bukan registri lengkap pra-2019. Harga terakhir tidak ditampilkan bila belum terverifikasi (—). Menampilkan {rows.length} entri.</p>
  <AnimatePresence mode="wait"><motion.div key={q+type+decade} initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.22,ease:[.22,1,.36,1]}} className="px-4 py-4 sm:px-6">
   {years.length===0?<p className="py-10 text-center text-sm text-dim">Tidak ada entri cocok.</p>:years.map(([year,items])=><section key={year} className="relative mb-6 pl-6 sm:pl-10">
    <span className="absolute left-[5px] top-2 h-full w-px bg-rule-hi sm:left-[9px]" aria-hidden="true"/>
    <h2 className="relative mb-3 font-display text-xl font-bold tabular-nums text-amber"><span className="absolute -left-6 top-1.5 h-3 w-3 rounded-full border-2 border-amber bg-void sm:-left-[31px]"/>{year} <span className="text-xs font-normal text-dim">· {items.length} emiten</span></h2>
    <div className="grid gap-px bg-rule md:grid-cols-2">{items.map(e=><article key={e.ticker+e.date} className="min-w-0 bg-panel p-3">
     <div className="flex flex-wrap items-center gap-2"><span className="font-display text-base font-bold text-ink-hi">{e.ticker}</span><span className={`border px-1.5 py-0.5 text-micro font-bold uppercase ${TYPE_CLS[e.type]}`}>{TYPE_ID[e.type]}</span><span className="ml-auto text-xs tabular-nums text-dim">{fmtDate(e.date)}</span></div>
     <p className="mt-1 text-sm text-ink">{e.name}</p><p className="mt-1 text-xs text-dim">{e.reason}</p>
     <div className="mt-2 flex items-center justify-between gap-2"><span className="text-micro text-dimmer">Harga terakhir —</span><a href={e.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-micro font-bold text-cyan hover:underline">Sumber: {e.sourceName}<ExternalLink className="h-3 w-3"/></a></div>
    </article>)}</div>
   </section>)}
  </motion.div></AnimatePresence>
 </div>;
}
