import { InlineBrandLoader } from "@/components/branding/InlineBrandLoader";
export default function DashboardLoading(){
 return <div className="flex min-h-0 flex-1 flex-col bg-panel" role="status" aria-live="polite">
  <div className="grid min-h-[220px] flex-1 place-items-center"><InlineBrandLoader size="lg" label="Memuat halaman"/></div>
  <div className="grid gap-px bg-rule lg:grid-cols-2" aria-hidden="true">{[0,1].map(s=><div key={s} className="min-w-0 bg-panel"><div className="h-12 border-b border-rule bg-panel-hi"/>{Array.from({length:4},(_,i)=><div key={i} className="flex h-16 items-center gap-3 border-b border-rule/50 px-4"><div className="h-8 w-8 bg-panel-hi motion-safe:animate-pulse"/><div className="h-3 w-32 max-w-[45%] bg-panel-hi motion-safe:animate-pulse"/><div className="ml-auto h-3 w-14 bg-panel-hi motion-safe:animate-pulse"/></div>)}</div>)}</div>
 </div>;
}
