import Link from "next/link";
import { IdxMark } from "@/components/branding/IdxMark";
import { Suspense } from "react";
import { isGuest, requireUser } from "@/lib/auth/session";
import { CommandBar } from "@/components/terminal/CommandBar";
import { UserBadge } from "@/components/terminal/UserBadge";
import { MarketStatusBadge } from "@/components/terminal/MarketStatusBadge";
import { Nav } from "@/components/terminal/Nav";
import { isOwnerUsername } from "@/lib/intelligence/access";
import { ensureStockCatalog } from "@/lib/stocks";
import { missingSettings } from "@/lib/config";
import { SetupRequired } from "@/components/SetupRequired";
import { TrendingDock } from "@/components/terminal/TrendingDock";
import { IhsgQuoteBadge } from "@/components/terminal/IhsgQuoteBadge";
import { getIhsgQuote } from "@/lib/market-data/ihsg";
import { COMPANY_CATALOG } from "@/lib/company-catalog";
import { getUiLanguage } from "@/lib/ui-language";
import { FooterClock } from "@/components/terminal/FooterClock";
import { BiRateFooter } from "@/components/terminal/BiRateFooter";
import { MobileExtensionDock } from "@/components/terminal/MobileExtensionDock";
import { ThemeControl } from "@/components/profile/ThemeControl";
import { LanguageToggle } from "@/components/profile/LanguageControl";
import { ExtensionSettings } from "@/components/terminal/ExtensionSettings";
import { cookies } from "next/headers";
import { TRENDING_EXTENSION_COOKIE } from "@/lib/trending-extension";
import { VOLUME_EXTENSION_COOKIE, WATCHLIST_EXTENSION_COOKIE } from "@/lib/mobile-extensions";

const codes = COMPANY_CATALOG.map((stock) => stock.code).sort();
const searchStocks = COMPANY_CATALOG.map(({ code, name, logoUrl }) => ({ code, name, logoUrl }));

async function IhsgHeader() {
  return <IhsgQuoteBadge initial={await getIhsgQuote()} />;
}

export default async function DashboardLayout({ children }: LayoutProps<"/">) {
  const missing = missingSettings();
  if (missing.length > 0) return <SetupRequired missing={missing} />;

  const user = await requireUser();
  const language = await getUiLanguage();
  const extensionCookies = await cookies();
  const initialExtensions = { trending: extensionCookies.get(TRENDING_EXTENSION_COOKIE)?.value === "on", watchlist: extensionCookies.get(WATCHLIST_EXTENSION_COOKIE)?.value === "on", volume: extensionCookies.get(VOLUME_EXTENSION_COOKIE)?.value === "on" };
  const extensionSettingsKey = `${initialExtensions.trending}-${initialExtensions.watchlist}-${initialExtensions.volume}`;
  await ensureStockCatalog();

  return (
    <div className="flex min-h-full flex-1 flex-col gap-px bg-rule">
      {/* ---- top bar ---- */}
      <header className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-px bg-rule sm:grid-cols-[auto_minmax(0,1fr)_auto] xl:grid-cols-[auto_minmax(10rem,1fr)_minmax(13rem,auto)_auto_auto]">
        <div className="col-start-1 row-start-1 flex min-w-0 items-stretch bg-panel">
        <Nav headerTrigger showAlert={isOwnerUsername(user.username)} />
        <Link
          href="/dashboard"
          aria-label="IDX Terminal — Beranda"
          className="flex min-w-0 items-center gap-2 bg-panel px-2 py-2 hover:opacity-80 sm:px-4"
        >
          <IdxMark width={39} height={22} decorative/>
          <span className="flex min-w-0 items-baseline whitespace-nowrap">
            <span className="text-sm font-extrabold tracking-tight text-[#ff1722] sm:text-base">IDX</span>
            <span className="ml-1.5 text-xs font-bold tracking-tight text-ink-hi sm:text-sm">Terminal</span>
          </span>
        </Link>
        </div>

        <div className="col-span-2 row-start-2 flex min-w-0 bg-panel sm:col-span-1 sm:col-start-2 sm:row-start-1 xl:col-start-2">
          <CommandBar stocks={searchStocks} />
        </div>

        <div className="col-span-2 row-start-3 flex min-w-0 items-center bg-panel sm:col-span-1 sm:col-start-1 sm:row-start-2 xl:col-start-3 xl:row-start-1">
          <Suspense fallback={<IhsgQuoteBadge initial={null} />}><IhsgHeader /></Suspense>
        </div>

        <div className="col-span-2 row-start-4 flex min-w-0 items-center bg-panel sm:col-start-2 sm:row-start-2 xl:col-span-1 xl:col-start-4 xl:row-start-1">
          <MarketStatusBadge />
        </div>

        <div className="col-start-2 row-start-1 flex items-stretch bg-panel sm:col-start-3 xl:col-start-5">
          <LanguageToggle />
          <ThemeControl compact />
          <ExtensionSettings key={extensionSettingsKey} compact initial={initialExtensions} />
          <UserBadge
            username={user.username}
            displayName={user.profile?.displayName ?? null}
            avatarUrl={user.profile?.avatarUrl ?? null}
            guest={isGuest(user)}
          />
        </div>
      </header>

      <Nav desktopOnly showAlert={isOwnerUsername(user.username)} />

      <Suspense fallback={null}><TrendingDock /></Suspense>
      <Suspense fallback={null}><MobileExtensionDock userId={user.id} /></Suspense>

      {/* ---- panes ---- */}
      <div className="flex min-h-0 flex-1 flex-col gap-px">{children}</div>

      {/* ---- status bar ---- */}
      <footer className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 bg-panel-hi px-4 py-3 text-micro uppercase tracking-[0.1em] text-dim sm:px-6">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <span title="Jumlah saham dalam katalog BEI bertanggal 12 Oktober 2026, bukan hitungan intraday real-time">
            {language === "id" ? "Emiten" : "Listings"} <span className="text-ink">{codes.length}</span>
          </span>
          <Suspense fallback={<span className="text-dim">BI-Rate …</span>}><BiRateFooter /></Suspense>
        </div>
        <FooterClock />
      </footer>
    </div>
  );
}
