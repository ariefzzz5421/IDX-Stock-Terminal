"use client";
import { useState } from "react";
const ICONS: Record<string,string> = {
  "Bloomberg Technoz": "https://www.bloombergtechnoz.com/favicon.ico",
  "Bareksa": "https://images.bareksa.com/logo/1.0.0/favicon.ico",
  "InvestorTrust": "https://investortrust.id/favicon.ico",
  "Roberts Wealth / Federal Reserve SEP": "https://robertswealth.com/wp-content/uploads/2026/11/cropped-RWM-logo-icon-32x32.png",
  "FSF / EIA": "https://www.fsf.co.id/assets/images/favicon.ico?v=22.12.1",
  "Konfirm Morning Briefing": "https://konfirm.news/favicon.ico",
};
export function NewsSourceIcon({ source }: { source: string }) {
  const [failed, setFailed] = useState(false);
  const url = ICONS[source];
  if (!url || failed) return <span aria-hidden="true" className="grid h-5 w-5 shrink-0 place-items-center rounded-sm border border-rule bg-panel-hi text-[9px] font-bold text-amber">{source.slice(0,1)}</span>;
  return <img src={url} alt="" width={20} height={20} loading="lazy" onError={() => setFailed(true)} className="h-5 w-5 shrink-0 rounded-sm bg-white object-contain p-px" />;
}
