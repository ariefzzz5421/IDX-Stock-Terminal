import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { Panel } from "@/components/terminal/Panel";
import { NEWS, NEWS_UPDATED, type NewsCategory } from "@/lib/news-data";
import { NewsSourceIcon } from "@/components/terminal/NewsSourceIcon";
import { getUiLanguage } from "@/lib/ui-language";

export const metadata: Metadata = { title: "News — IDX Terminal" };
export const dynamic = "force-dynamic";

const CATEGORIES: Array<"Semua" | NewsCategory> = ["Semua", "Indonesia", "Global", "Komoditas"];

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  await requireUser();
  const language = await getUiLanguage();
  const en = language === "en";
  const { kategori } = await searchParams;
  const active = CATEGORIES.includes(kategori as NewsCategory) ? (kategori as NewsCategory) : "Semua";
  const items = NEWS.filter((item) => active === "Semua" || item.category === active);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-px">
      <Panel
        title={en ? "Major market news" : "Berita pasar utama"}
        meta={en ? `Sourced curation · updated 17 December 2026 · BI Rate 6.25% (15–16 Dec 2026 meeting)` : `Kurasi bersumber · diperbarui ${NEWS_UPDATED} · BI-Rate 6,25% (RDG 15–16 Des 2026)`}
        bodyClassName="p-3 sm:p-4"
      >
        <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Kategori berita">
          {CATEGORIES.map((category) => (
            <Link
              key={category}
              href={category === "Semua" ? "/news" : `/news?kategori=${category}`}
              aria-current={active === category ? "page" : undefined}
              className={`min-h-9 px-3 py-2 text-xs font-semibold uppercase tracking-wider ${
                active === category ? "bg-amber text-black" : "bg-panel-hi text-ink hover:text-ink-hi"
              }`}
            >
              {en && category === "Semua" ? "All" : en && category === "Komoditas" ? "Commodities" : category}
            </Link>
          ))}
        </div>
        <div className="grid min-w-0 gap-px bg-rule md:grid-cols-2">
          {items.map((item) => (
            <article key={`${item.url}-${item.headline}`} className="min-w-0 bg-panel p-4">
              <p className="flex flex-wrap items-center gap-2 text-micro uppercase tracking-[0.1em] text-dim">
                <span className="text-amber">{en && item.category === "Komoditas" ? "Commodities" : item.category}</span>
                {item.major && <span className="bg-amber px-1.5 py-0.5 font-bold text-black">{en ? "Major" : "Utama"}</span>}
                <span>{item.date}</span>
              </p>
              <h2 className="mt-2 text-base font-bold leading-snug text-ink-hi">{en ? item.headlineEn : item.headline}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink">{en ? item.summaryEn : item.summary}</p>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-w-0 items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan hover:underline"
              >
                <NewsSourceIcon source={item.source} /><span className="truncate">{en ? "Source" : "Sumber"}: {item.source} ↗</span>
              </a>
            </article>
          ))}
        </div>
        <p className="mt-3 text-micro uppercase tracking-[0.1em] text-dim">
          {en ? "Dated curated dataset — not a real-time feed. Open the source for the full story." : "Dataset kurasi bertanggal — bukan umpan real-time. Klik sumber untuk berita lengkap."}
        </p>
      </Panel>
    </div>
  );
}
