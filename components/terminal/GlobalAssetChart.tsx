"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Point = { t: number; close: number };
const RANGES = ["1M", "6M", "1Y", "5Y", "MAX"] as const;
const W = 880;
const H = 320;
const PAD = { top: 18, right: 16, bottom: 30, left: 16 };

/** Full interactive price chart for a global asset (Yahoo Finance history). */
export function GlobalAssetChart({ slug }: { slug: string }) {
  const [range, setRange] = useState<(typeof RANGES)[number]>("1Y");
  const [points, setPoints] = useState<Point[]>([]);
  const [currency, setCurrency] = useState("USD");
  const [active, setActive] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    fetch(`/api/global/chart?slug=${encodeURIComponent(slug)}&range=${range}`)
      .then(async (r) => {
        const body = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(body.error ?? "Gagal memuat chart.");
        return body;
      })
      .then((body) => {
        if (cancelled) return;
        setPoints(body.points ?? []);
        setCurrency(body.currency ?? "USD");
        setActive(null);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Gagal memuat chart.");
      });
    return () => {
      cancelled = true;
    };
  }, [slug, range]);

  const { path, area, coords, first, last, changePct, up } = useMemo(() => {
    if (!points.length) return { path: "", area: "", coords: [], first: null, last: null, changePct: null, up: true };
    const min = Math.min(...points.map((p) => p.close)) * 0.985;
    const max = Math.max(...points.map((p) => p.close)) * 1.015;
    const x = (i: number) => PAD.left + (i / Math.max(1, points.length - 1)) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
    const coords = points.map((p, i) => ({ x: x(i), y: y(p.close) }));
    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const area = `${path} L${coords.at(-1)!.x},${H - PAD.bottom} L${coords[0].x},${H - PAD.bottom} Z`;
    const first = points[0].close;
    const last = points.at(-1)!.close;
    return { path, area, coords, first, last, changePct: ((last - first) / first) * 100, up: last >= first };
  }, [points]);

  const shown = active != null ? points[active] : points.at(-1);
  const shownCoord = active != null ? coords[active] : coords.at(-1);
  const fmt = (v: number) => v.toLocaleString("id-ID", { maximumFractionDigits: 2 });

  function scrub(clientX: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !points.length) return;
    const ratio = (clientX - rect.left) / rect.width;
    setActive(Math.max(0, Math.min(points.length - 1, Math.round(ratio * (points.length - 1)))));
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
        {shown ? (
          <>
            <span className="font-display text-2xl font-bold tabular-nums text-ink-hi">
              {currency === "USD" ? "$" : ""}{fmt(shown.close)}
              {currency !== "USD" ? <span className="ml-1 text-sm text-dim">{currency}</span> : null}
            </span>
            <span className="text-sm tabular-nums text-dim">
              {new Date(shown.t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
            </span>
            {changePct != null ? (
              <span className={`text-sm font-bold tabular-nums ${up ? "text-up" : "text-down"}`}>
                {changePct >= 0 ? "+" : ""}{fmt(changePct)}% <span className="font-normal text-dim">dalam {range}</span>
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-sm text-dim">{error ?? "Memuat chart…"}</span>
        )}
        <div className="ml-auto flex gap-1">
          {RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              aria-pressed={range === r}
              className={`min-h-9 px-3 font-display text-xs font-bold transition-transform active:scale-95 ${range === r ? "bg-amber text-void" : "border border-rule text-dim hover:border-amber hover:text-amber"}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>
      {points.length > 1 && shownCoord ? (
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none select-none"
          role="img"
          aria-label="Chart harga"
          onPointerMove={(e) => scrub(e.clientX)}
          onPointerDown={(e) => scrub(e.clientX)}
          onPointerLeave={() => setActive(null)}
        >
          <defs>
            <linearGradient id="ga-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={up ? "#22c55e" : "#ef4444"} stopOpacity="0.32" />
              <stop offset="100%" stopColor={up ? "#22c55e" : "#ef4444"} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area} fill="url(#ga-area)" />
          <path d={path} fill="none" stroke={up ? "#22c55e" : "#ef4444"} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <line x1={shownCoord.x} x2={shownCoord.x} y1={PAD.top} y2={H - PAD.bottom} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="4 4" className="text-dim" />
          <circle cx={shownCoord.x} cy={shownCoord.y} r="5.5" fill={up ? "#22c55e" : "#ef4444"} stroke="#0b0e14" strokeWidth="2" />
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const i = Math.round(f * (points.length - 1));
            return (
              <text key={f} x={coords[i].x} y={H - 8} textAnchor="middle" fontSize="11" className="fill-dim tabular-nums">
                {new Date(points[i].t).toLocaleDateString("id-ID", { month: "short", year: "2-digit" })}
              </text>
            );
          })}
        </svg>
      ) : null}
      {first != null && last != null ? (
        <p className="mt-1 text-[11px] tabular-nums text-dim">
          Awal periode {fmt(first)} → terakhir {fmt(last)} · sumber Yahoo Finance
        </p>
      ) : null}
    </div>
  );
}
