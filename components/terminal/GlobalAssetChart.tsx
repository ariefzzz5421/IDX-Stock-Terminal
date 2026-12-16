"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { InlineBrandLoader } from "@/components/branding/InlineBrandLoader";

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
  const [view, setView] = useState<{ start: number; end: number } | null>(null);
  const dragRef = useRef<{ x: number; start: number; end: number } | null>(null);
  const pinchRef = useRef<{ dist: number; start: number; end: number } | null>(null);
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
        setView(null);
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

  const effView = view ?? { start: 0, end: Math.max(0, points.length - 1) };
  const visible = points
    .slice(Math.max(0, Math.floor(effView.start)), Math.min(points.length - 1, Math.ceil(effView.end)) + 1)
    .map((p, i) => ({ ...p, index: Math.max(0, Math.floor(effView.start)) + i }));

  const { path, area, coords, first, last, changePct, up } = useMemo(() => {
    if (!visible.length) return { path: "", area: "", coords: [] as { x: number; y: number; index: number }[], first: null, last: null, changePct: null, up: true };
    const min = Math.min(...visible.map((p) => p.close)) * 0.985;
    const max = Math.max(...visible.map((p) => p.close)) * 1.015;
    const span = Math.max(1, effView.end - effView.start);
    const x = (i: number) => PAD.left + ((i - effView.start) / span) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
    const coords = visible.map((p) => ({ x: x(p.index), y: y(p.close), index: p.index }));
    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const area = `${path} L${coords.at(-1)!.x},${H - PAD.bottom} L${coords[0].x},${H - PAD.bottom} Z`;
    const first = visible[0].close;
    const last = visible.at(-1)!.close;
    return { path, area, coords, first, last, changePct: ((last - first) / first) * 100, up: last >= first };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, view]);

  const shown = active != null ? points[active] : points.at(-1);
  const shownCoord = (active != null ? coords.find((c) => c.index === active) : undefined) ?? coords.at(-1);

  function clampView(start: number, end: number) {
    const maxEnd = Math.max(0, points.length - 1);
    const span = Math.max(5, Math.min(maxEnd, end - start));
    let s = start;
    let e = start + span;
    if (s < 0) { s = 0; e = span; }
    if (e > maxEnd) { e = maxEnd; s = e - span; }
    return { start: s, end: e };
  }
  function zoom(factor: number, centerRatio = 0.5) {
    const span = effView.end - effView.start;
    const center = effView.start + span * centerRatio;
    const nextSpan = span * factor;
    setView(clampView(center - nextSpan * centerRatio, center + nextSpan * (1 - centerRatio)));
  }
  const fmt = (v: number) => v.toLocaleString("id-ID", { maximumFractionDigits: 2 });

  function scrub(clientX: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || !points.length) return;
    const ratio = (clientX - rect.left) / rect.width;
    setActive(Math.max(0, Math.min(points.length - 1, Math.round(effView.start + ratio * (effView.end - effView.start)))));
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
          error ? <span className="text-sm text-dim">{error}</span> : <InlineBrandLoader size="md" label="Memuat chart"/>
        )}
        <div className="ml-auto flex gap-1">
          <button type="button" onClick={() => zoom(0.55)} aria-label="Perbesar chart" className="grid min-h-9 w-9 place-items-center border border-rule font-display text-base font-black text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">+</button>
          <button type="button" onClick={() => zoom(1.8)} aria-label="Perkecil chart" className="grid min-h-9 w-9 place-items-center border border-rule font-display text-base font-black text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">−</button>
          {view ? (
            <button type="button" onClick={() => setView(null)} className="min-h-9 border border-rule px-2 text-[11px] font-bold text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">Reset</button>
          ) : null}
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
          className="w-full cursor-grab touch-none select-none active:cursor-grabbing"
          role="img"
          aria-label="Chart harga. Seret untuk menggeser, cubit atau scroll untuk zoom."
          onWheel={(e) => {
            const rect = svgRef.current?.getBoundingClientRect();
            zoom(e.deltaY < 0 ? 0.8 : 1.25, rect ? (e.clientX - rect.left) / rect.width : 0.5);
          }}
          onPointerDown={(e) => {
            svgRef.current?.setPointerCapture?.(e.pointerId);
            dragRef.current = { x: e.clientX, start: effView.start, end: effView.end };
            scrub(e.clientX);
          }}
          onPointerMove={(e) => {
            if (pinchRef.current) return;
            const drag = dragRef.current;
            const rect = svgRef.current?.getBoundingClientRect();
            if (drag && rect && Math.abs(e.clientX - drag.x) > 2) {
              const span = drag.end - drag.start;
              if (span < points.length - 1) {
                const shift = -((e.clientX - drag.x) / rect.width) * span;
                setView(clampView(drag.start + shift, drag.end + shift));
              }
              scrub(e.clientX);
            } else if (!drag) {
              scrub(e.clientX);
            }
          }}
          onPointerUp={() => { dragRef.current = null; }}
          onPointerCancel={() => { dragRef.current = null; pinchRef.current = null; }}
          onTouchMove={(e) => {
            if (e.touches.length === 2) {
              const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
              if (!pinchRef.current) {
                pinchRef.current = { dist, start: effView.start, end: effView.end };
              } else {
                const span = pinchRef.current.end - pinchRef.current.start;
                const nextSpan = span * (pinchRef.current.dist / Math.max(1, dist));
                const center = (pinchRef.current.start + pinchRef.current.end) / 2;
                setView(clampView(center - nextSpan / 2, center + nextSpan / 2));
              }
            }
          }}
          onTouchEnd={() => { pinchRef.current = null; }}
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
            const i = Math.round(f * (visible.length - 1));
            if (!visible[i] || !coords[i]) return null;
            return (
              <text key={f} x={coords[i].x} y={H - 8} textAnchor="middle" fontSize="13" fontWeight="800" className="fill-ink tabular-nums">
                {new Date(visible[i].t).toLocaleDateString("id-ID", { month: "short", year: "2-digit" })}
              </text>
            );
          })}
        </svg>
      ) : null}
      {first != null && last != null ? (
        <p className="mt-1 text-[11px] tabular-nums text-dim">
          Awal periode {fmt(first)} → terakhir {fmt(last)} · sumber Yahoo Finance · seret untuk menggeser, cubit/scroll untuk zoom
        </p>
      ) : null}
    </div>
  );
}
