"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";
import { useProfileLanguage } from "@/components/profile/LanguageControl";

const INDONESIAN_LABELS: Record<string, string> = {
  "/dashboard": "Beranda", "/watchlist": "Pantauan", "/top10": "Top 10",
  "/foreign-flow": "Foreign Flow", "/hot": "Hot", "/market": "Pasar", "/global": "Global", "/news": "Berita", "/e-ipo": "E-IPO",
  "/gdp": "GDP", "/sector": "Sector", "/overview": "Overview", "/free-float": "Free Float", "/konglo": "Konglo", "/lokasi-bisnis": "Lokasi Bisnis",
  "/ai-analyst": "AI Analyst", "/alert": "Alert", "/extension": "Extension", "/bei": "BEI", "/sejarah": "Sejarah", "/suspensi": "Suspensi", "/delisting": "Delisting", "/panduan": "Panduan", "/research": "Research", "/stream": "Stream", "/account": "Profil",
};


export function Nav({ preview = false, headerTrigger = false, desktopOnly = false, showAlert = false }: { preview?: boolean; headerTrigger?: boolean; desktopOnly?: boolean; showAlert?: boolean }) {
  const pathname = usePathname();
  const language = useProfileLanguage();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  const labelFor = (href: string, fallback: string) => language === "id" ? INDONESIAN_LABELS[href] ?? fallback : fallback;
  const hrefFor = (href: string) => preview && href === "/dashboard" ? "/preview" : preview && href === "/lokasi-bisnis" ? "/preview/lokasi-bisnis" : href;
  const isActive = (href: string) => pathname === hrefFor(href) || (hrefFor(href) !== "/preview" && pathname.startsWith(`${hrefFor(href)}/`));
  const visibleItems = NAV_ITEMS.filter((item) => item.href !== "/extension" && (showAlert || item.href !== "/alert"));
  const PRIMARY_HREFS = ["/dashboard", "/watchlist", "/top10", "/market", "/news", "/gdp", "/ai-analyst"];
  const PRIMARY_ITEMS = PRIMARY_HREFS.map((href) => visibleItems.find((item) => item.href === href)).filter((item): item is NonNullable<typeof item> => Boolean(item));
  const MORE_ITEMS = visibleItems.filter((item) => !PRIMARY_HREFS.includes(item.href));
  const activeItem = visibleItems.find((item) => isActive(item.href));

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const triggerButton = trigger.current;
    document.body.style.overflow = "hidden";
    close.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key === "Tab") {
        const focusable = [...(drawer.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])].filter((element) => element.getClientRects().length > 0);
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      triggerButton?.focus();
    };
  }, [open]);

  return <>
    {!desktopOnly && <div className={headerTrigger ? "flex shrink-0 items-center bg-panel pl-1 sm:pl-2" : "flex min-w-0 items-center justify-between bg-panel-hi px-3 py-1 lg:hidden"}>
      <button ref={trigger} type="button" aria-label="Buka menu" aria-expanded={open} aria-controls="mobile-terminal-menu" onClick={() => setOpen(true)} className={headerTrigger ? "inline-flex h-11 w-11 items-center justify-center text-amber focus-visible:outline-2 focus-visible:outline-amber" : "inline-flex min-h-10 items-center gap-2 px-2 text-xs font-bold uppercase tracking-wider text-amber focus-visible:outline-2 focus-visible:outline-amber"}>
        <Menu className="h-5 w-5" aria-hidden="true" />{!headerTrigger && "Menu"}
      </button>
      {!headerTrigger && activeItem && <span className="flex min-w-0 items-center gap-1.5 truncate text-xs font-semibold uppercase tracking-wider text-ink-hi"><activeItem.icon aria-hidden="true" className="h-4 w-4 shrink-0 text-amber" />{labelFor(activeItem.href, activeItem.label)}</span>}
    </div>}

    {!headerTrigger && <nav aria-label={preview ? "Menu pratinjau terminal" : "Menu terminal"} className="terminal-nav hidden min-w-0 items-stretch gap-px overflow-hidden bg-rule lg:flex">
      {PRIMARY_ITEMS.map((tab) => {
        const label = labelFor(tab.href, tab.label);
        const shortLabel = tab.shortLabel ?? label;
        const active = isActive(tab.href);
        return <Link key={tab.href} href={hrefFor(tab.href)} aria-label={label} title={label} aria-current={active ? "page" : undefined} className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-xs font-semibold uppercase tracking-[0.06em] transition-colors ${active ? "bg-panel font-bold text-amber shadow-[inset_0_-2px_0_0_var(--color-amber)]" : "bg-panel-hi text-ink hover:bg-panel hover:text-ink-hi"}`}><tab.icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" /><span className="hidden min-[1280px]:inline min-[1600px]:hidden">{shortLabel}</span><span className="hidden min-[1600px]:inline">{label}</span></Link>;
      })}
      <div className="relative flex min-w-0 flex-1">
        <button type="button" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen(!moreOpen)} className={`flex min-w-0 flex-1 items-center justify-center gap-1 whitespace-nowrap px-2 py-2 text-xs font-semibold uppercase tracking-[0.06em] transition-colors ${MORE_ITEMS.some((item) => isActive(item.href)) ? "bg-panel font-bold text-amber shadow-[inset_0_-2px_0_0_var(--color-amber)]" : "bg-panel-hi text-ink hover:bg-panel hover:text-ink-hi"}`}>{language === "id" ? "Lainnya" : "More"}<ChevronDown aria-hidden="true" className="h-3.5 w-3.5 shrink-0" /></button>
        {moreOpen && <><button type="button" aria-label="Tutup menu lainnya" className="fixed inset-0 z-40 cursor-default" onClick={() => setMoreOpen(false)} /><div role="menu" className="absolute right-0 top-full z-50 grid w-56 grid-cols-1 border border-rule-hi bg-panel shadow-2xl">{MORE_ITEMS.map((item) => { const active = isActive(item.href); return <Link key={item.href} role="menuitem" href={hrefFor(item.href)} aria-current={active ? "page" : undefined} onClick={() => setMoreOpen(false)} className={`flex min-h-10 items-center gap-2.5 px-3 text-xs font-semibold uppercase tracking-wider ${active ? "bg-amber/10 font-bold text-amber" : "text-ink hover:bg-panel-hi hover:text-ink-hi"}`}><item.icon aria-hidden="true" className="h-4 w-4 shrink-0" />{labelFor(item.href, item.label)}</Link>; })}</div></>}
      </div>
    </nav>}

    {open && <div id="mobile-terminal-menu" className="fixed inset-0 z-[100]">
      <button type="button" className="absolute inset-0 bg-black/70" aria-label="Tutup menu" onClick={() => setOpen(false)} />
      <nav ref={drawer} aria-label="Menu terminal" role="dialog" aria-modal="true" className="absolute inset-y-0 left-0 flex w-[min(20rem,88vw)] flex-col border-r border-rule bg-panel shadow-2xl">
        <div className="flex min-h-14 items-center justify-between border-b border-rule px-4"><strong className="font-display text-sm uppercase tracking-widest text-amber">IDX / Terminal</strong><button ref={close} type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="flex h-10 w-10 items-center justify-center text-ink focus-visible:outline-2 focus-visible:outline-amber"><X className="h-5 w-5" /></button></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {visibleItems.map((item) => {
            const active = isActive(item.href);
            return <Link key={item.href} href={hrefFor(item.href)} aria-current={active ? "page" : undefined} onClick={() => setOpen(false)} className={`flex min-h-12 items-center gap-3 border-l-2 px-3 text-sm font-semibold ${active ? "border-amber bg-amber/10 font-bold text-amber" : "border-transparent text-ink hover:bg-panel-hi hover:text-ink-hi"}`}><item.icon aria-hidden="true" className="h-4 w-4 shrink-0" />{labelFor(item.href, item.label)}</Link>;
          })}
        </div>
      </nav>
    </div>}
  </>;
}
