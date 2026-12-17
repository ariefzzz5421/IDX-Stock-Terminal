import { directionClass, formatPct, formatPrice } from "@/lib/format";
import type { GlobalQuote } from "@/lib/market-data/global-tape";
import { FeedUnavailableStrip } from "@/components/terminal/FeedGuard";

function AssetIcon({ icon }: { icon: GlobalQuote["icon"] }) {
  const common = "h-7 w-7 shrink-0";
  switch (icon) {
    case "btc":
      return (
        <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="#f7931a" />
          <path fill="#fff" d="M22.6 13.9c.3-2.1-1.3-3.2-3.5-4l.7-2.9-1.8-.4-.7 2.8-1.4-.4.7-2.8-1.8-.5-.7 2.9-1.1-.3-2.4-.6-.5 1.9s1.3.3 1.3.3c.7.2.8.7.8 1.1l-.8 3.2.2.1-.2-.1-1.1 4.4c-.1.2-.3.6-.8.5 0 0-1.3-.3-1.3-.3l-.9 2 2.3.6 1.2.3-.7 3 1.8.4.7-2.9 1.4.4-.7 2.9 1.8.4.7-3c3 .6 5.2.4 6.2-2.4.8-2.2 0-3.5-1.6-4.3 1.2-.3 2-1 2.3-2.5zm-4.1 5.5c-.5 2.1-4.1 1-5.3.7l.9-3.8c1.2.3 4.9.8 4.4 3.1zm.5-5.5c-.5 1.9-3.4.9-4.4.7l.9-3.4c1 .2 4 .6 3.5 2.7z" />
        </svg>
      );
    case "gold":
      return (
        <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
          <defs><linearGradient id="au" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fde68a" /><stop offset="55%" stopColor="#f59e0b" /><stop offset="100%" stopColor="#b45309" /></linearGradient></defs>
          <path d="M11 6h10l3 7H8l3-7Z" fill="url(#au)" stroke="#92400e" strokeWidth="1" />
          <path d="M4 16h10l3 7H1l3-7Zm14 0h10l3 7H15l3-7Z" fill="url(#au)" stroke="#92400e" strokeWidth="1" />
          <path d="M12 8.5h8M6 18.5h6M20 18.5h6" stroke="#fff7d6" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case "coal":
      return (
        <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
          <path d="M7 24 4 15l7-8 9-2 8 7-2 12-9 3-10-3Z" fill="#18181b" stroke="#52525b" strokeWidth="1.2" />
          <path d="m11 7 4 7-8 1m8-8 7 5-7 2-4-7m0 7 3 9m4-11-3 9" fill="none" stroke="#71717a" strokeWidth="1.2" />
          <path d="m12 10 2 3M21 11l2 3" stroke="#d4d4d8" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "oil":
      return (
        <svg viewBox="0 0 32 32" className={common} aria-hidden="true">
          <defs><linearGradient id="oilg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#334155" /><stop offset="100%" stopColor="#020617" /></linearGradient></defs>
          <path d="M16 3c3 5 8 9.5 8 15a8 8 0 1 1-16 0c0-5.5 5-10 8-15Z" fill="url(#oilg)" stroke="#0ea5e9" strokeWidth="1.2" />
          <path d="M12 15a4.5 4.5 0 0 0 3 6" fill="none" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "spx":
      return (
        <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#0033a0] font-display text-[9px] font-black text-white">S&amp;P</span>
      );
    case "nikkei": return <span className="grid h-7 w-7 shrink-0 place-items-center bg-white font-display text-[10px] font-black text-[#bc002d]">日</span>;
    case "hsi": return <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#de2910] font-display text-[9px] font-black text-white">HS</span>;
    case "stoxx": return <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#003399] font-display text-[9px] font-black text-[#ffcc00]">EU</span>;
    case "ftse": return <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#012169] font-display text-[9px] font-black text-white">UK</span>;
    case "ihsg":
      return (
        <span className="grid h-7 w-7 shrink-0 place-items-center bg-[#e30613] font-display text-[9px] font-black italic text-white">IDX</span>
      );
  }
}

/** Global market tape above the stock tape. Groups repeat so the loop never shows a gap. */
export function GlobalTape({ quotes }: { quotes: GlobalQuote[] }) {
  if (!quotes.length) return <FeedUnavailableStrip label="Pasar global" />;
  const group = (key: number) => (
    <div key={key} aria-hidden={key > 0 || undefined} className="market-tape-group">
      {quotes.map((quote) => (
        <span key={quote.id} className="flex min-w-0 items-center gap-2 bg-panel px-3 py-2">
          <AssetIcon icon={quote.icon} />
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold text-ink-hi">
              {quote.label} <span className="font-normal text-dim">{quote.sub}</span>
            </span>
            <span className="block truncate text-micro tabular-nums text-ink">
              {quote.usd ? "$" : ""}{formatPrice(quote.price)}{" "}
              <span className={`font-semibold ${directionClass(quote.changePct)}`}>{formatPct(quote.changePct)}</span>
            </span>
          </span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="block border-y border-rule">
      <div className="market-tape-window flex w-full min-w-0 bg-rule" aria-label="Pasar global: indeks utama, IHSG, emas, batu bara, minyak, Bitcoin">
        <div className="market-tape-track" style={{ animationDuration: "38s" }}>
          {[0, 1, 2, 3, 4, 5].map(group)}
        </div>
      </div>
    </div>
  );
}
