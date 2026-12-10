"use client";

import { useState } from "react";
import { StockTable, type StockRow } from "./StockTable";
import type { UiLanguage } from "@/lib/ui-language";

export type BoardCategory = {
  id: string;
  label: string;
  rows: StockRow[];
  metric?: "mcap" | "pe" | "profit" | "eps";
};

/** Category dropdown board with Show more (10 → 30). New categories can be
 * appended to the list without touching this component. */
export function MarketBoard({
  categories,
  language = "id",
  emptyMessage,
}: {
  categories: BoardCategory[];
  language?: UiLanguage;
  emptyMessage?: string;
}) {
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [expanded, setExpanded] = useState(false);
  const category = categories.find((c) => c.id === categoryId) ?? categories[0];
  const rows = category ? category.rows.slice(0, expanded ? 30 : 10) : [];

  return (
    <div>
      <div className="flex items-center gap-2 border-b border-rule px-4 py-2.5">
        <label className="flex items-center gap-2 text-micro font-bold uppercase tracking-[0.1em] text-dim">
          Kategori
          <select
            value={category?.id ?? ""}
            onChange={(e) => { setCategoryId(e.target.value); setExpanded(false); }}
            aria-label="Kategori papan saham"
            className="border border-rule bg-panel px-2.5 py-2 text-xs font-bold normal-case tracking-normal text-ink outline-none transition-colors hover:border-dim focus:border-amber"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </label>
        <span className="ml-auto text-xs tabular-nums text-dim">
          Top <strong className="text-ink-hi">{rows.length}</strong>
        </span>
      </div>
      <StockTable language={language} rows={rows} rank metric={category?.metric ?? "mcap"} emptyMessage={emptyMessage} />
      {category && category.rows.length > 10 ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full border-t border-rule px-4 py-3 text-xs font-bold uppercase tracking-[0.08em] text-cyan transition-colors hover:bg-panel-hi hover:text-amber"
        >
          {expanded ? "Show less" : `Show more · Top ${Math.min(30, category.rows.length)}`}
        </button>
      ) : null}
    </div>
  );
}

/** Plain ranked board with Show more (10 → 30). */
export function ExpandableBoard({
  rows,
  language = "id",
  emptyMessage,
}: {
  rows: StockRow[];
  language?: UiLanguage;
  emptyMessage?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const visible = rows.slice(0, expanded ? 30 : 10);
  return (
    <div>
      <StockTable language={language} rows={visible} rank emptyMessage={emptyMessage} />
      {rows.length > 10 ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="w-full border-t border-rule px-4 py-3 text-xs font-bold uppercase tracking-[0.08em] text-cyan transition-colors hover:bg-panel-hi hover:text-amber"
        >
          {expanded ? "Show less" : `Show more · Top ${Math.min(30, rows.length)}`}
        </button>
      ) : null}
    </div>
  );
}
