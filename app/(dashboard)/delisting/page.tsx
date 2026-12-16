import type { Metadata } from "next";
import { DelistingExplorer } from "@/components/delisting/DelistingExplorer";
export const metadata: Metadata = { title: "Delisting BEI — IDX Terminal" };
export default function DelistingPage(){
 return <main className="min-w-0 flex-1 bg-panel">
  <header className="border-b border-rule px-4 py-4 sm:px-6"><p className="font-display text-micro font-bold uppercase tracking-[0.14em] text-amber">Sejarah Pasar</p><h1 className="mt-1 font-display text-2xl font-bold text-ink-hi">Delisting BEI</h1><p className="mt-1 max-w-3xl text-sm text-dim">Linimasa saham yang dihapus pencatatannya dari Bursa Efek Indonesia — sukarela, forced, merger, dan pailit — dari pengumuman BEI dan sumber reputabel.</p></header>
  <DelistingExplorer/>
 </main>;
}
