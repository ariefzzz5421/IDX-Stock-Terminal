"use client";

import { useMemo, useRef, useState } from "react";

type Point = { year: number; gdp: number; growth: number | null };

const W = 720;
const H = 260;
const PAD = { top: 18, right: 16, bottom: 34, left: 16 };

export function fmtGdpShort(value: number): string {
  if (value >= 1e12) return `$${(value / 1e12).toLocaleString("en-US", { maximumFractionDigits: 2 })}T`;
  return `$${Math.round(value / 1e9).toLocaleString("en-US")}B`;
}

/** Interactive GDP line chart: scrub, drag to pan, wheel/pinch/buttons to zoom. */
export function GdpChart({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number>(points.length - 1);
  const [view, setView] = useState<{ start: number; end: number }>({ start: 0, end: points.length - 1 });
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ x: number; start: number; end: number; moved: boolean } | null>(null);
  const pinchRef = useRef<{ dist: number; start: number; end: number } | null>(null);

  const visible = useMemo(() => {
    const start = Math.max(0, Math.floor(view.start));
    const end = Math.min(points.length - 1, Math.ceil(view.end));
    return points.slice(start, end + 1).map((p, i) => ({ ...p, index: start + i }));
  }, [points, view]);

  const { path, area, coords } = useMemo(() => {
    const min = Math.min(...visible.map((p) => p.gdp)) * 0.92;
    const max = Math.max(...visible.map((p) => p.gdp)) * 1.03;
    const span = Math.max(1, view.end - view.start);
    const x = (index: number) => PAD.left + ((index - view.start) / span) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
    const coords = visible.map((p) => ({ x: x(p.index), y: y(p.gdp), index: p.index }));
    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const area = coords.length
      ? `${path} L${coords.at(-1)!.x},${H - PAD.bottom} L${coords[0].x},${H - PAD.bottom} Z`
      : "";
    return { path, area, coords };
  }, [visible, view]);

  const point = points[active];
  const activeCoord = coords.find((c) => c.index === active) ?? coords.at(-1);
  const zoomed = view.end - view.start < points.length - 1;

  function clampView(start: number, end: number) {
    const span = Math.max(3, Math.min(points.length - 1, end - start));
    let s = start;
    let e = start + span;
    if (s < 0) { s = 0; e = span; }
    if (e > points.length - 1) { e = points.length - 1; s = e - span; }
    return { start: s, end: e };
  }

  function zoom(factor: number, centerRatio = 0.5) {
    const span = view.end - view.start;
    const center = view.start + span * centerRatio;
    const nextSpan = span * factor;
    setView(clampView(center - nextSpan * centerRatio, center + nextSpan * (1 - centerRatio)));
  }

  function indexAt(clientX: number): number {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return active;
    const ratio = (clientX - rect.left) / rect.width;
    return Math.max(0, Math.min(points.length - 1, Math.round(view.start + ratio * (view.end - view.start))));
  }

  return (
    <div>
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-black tabular-nums text-ink-hi">{point.year}</p>
          <p className="mt-0.5 flex flex-wrap items-baseline gap-x-3">
            <span className="font-display text-xl font-black tabular-nums text-amber">{fmtGdpShort(point.gdp)}</span>
            <span className={`text-sm font-bold tabular-nums ${(point.growth ?? 0) >= 0 ? "text-up" : "text-down"}`}>
              {point.growth == null ? "—" : `${point.growth >= 0 ? "+" : ""}${point.growth.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`}
              <span className="ml-1 font-normal text-dim">pertumbuhan riil</span>
            </span>
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" onClick={() => zoom(0.6)} aria-label="Perbesar chart" className="grid h-9 w-9 place-items-center border border-rule font-display text-base font-black text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">+</button>
          <button type="button" onClick={() => zoom(1.7)} aria-label="Perkecil chart" className="grid h-9 w-9 place-items-center border border-rule font-display text-base font-black text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">−</button>
          {zoomed ? (
            <button type="button" onClick={() => setView({ start: 0, end: points.length - 1 })} className="h-9 border border-rule px-2 text-[11px] font-bold text-dim transition-transform hover:border-amber hover:text-amber active:scale-95">Reset</button>
          ) : null}
        </div>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full cursor-grab touch-none select-none active:cursor-grabbing"
        role="img"
        aria-label={`Grafik garis GDP Indonesia ${points[0]?.year} sampai ${points.at(-1)?.year}. Seret untuk menggeser, cubit atau scroll untuk zoom.`}
        onWheel={(e) => {
          const rect = svgRef.current?.getBoundingClientRect();
          const ratio = rect ? (e.clientX - rect.left) / rect.width : 0.5;
          zoom(e.deltaY < 0 ? 0.8 : 1.25, ratio);
        }}
        onPointerDown={(e) => {
          (e.target as Element).setPointerCapture?.(e.pointerId);
          dragRef.current = { x: e.clientX, start: view.start, end: view.end, moved: false };
          setActive(indexAt(e.clientX));
        }}
        onPointerMove={(e) => {
          if (pinchRef.current) return;
          const drag = dragRef.current;
          const rect = svgRef.current?.getBoundingClientRect();
          if (drag && rect && Math.abs(e.clientX - drag.x) > 6) {
            drag.moved = true;
            const span = drag.end - drag.start;
            const shift = -((e.clientX - drag.x) / rect.width) * span;
            setView(clampView(drag.start + shift, drag.end + shift));
          } else if (!drag) {
            setActive(indexAt(e.clientX));
          }
        }}
        onPointerUp={() => { dragRef.current = null; }}
        onPointerCancel={() => { dragRef.current = null; pinchRef.current = null; }}
        onTouchMove={(e) => {
          if (e.touches.length === 2) {
            const dist = Math.hypot(
              e.touches[0].clientX - e.touches[1].clientX,
              e.touches[0].clientY - e.touches[1].clientY,
            );
            if (!pinchRef.current) {
              pinchRef.current = { dist, start: view.start, end: view.end };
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
          <linearGradient id="gdp-line" x1="0" x2="1">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="60%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#fb7185" />
          </linearGradient>
          <linearGradient id="gdp-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#gdp-area)" />
        <path d={path} fill="none" stroke="url(#gdp-line)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {activeCoord ? (
          <>
            <line x1={activeCoord.x} x2={activeCoord.x} y1={PAD.top} y2={H - PAD.bottom} stroke="currentColor" strokeOpacity="0.3" strokeDasharray="4 4" className="text-dim" />
            <circle cx={activeCoord.x} cy={activeCoord.y} r="6" fill="#f59e0b" stroke="#0b0e14" strokeWidth="2" />
          </>
        ) : null}
        {visible.map((p, i) => {
          const step = visible.length > 12 ? 3 : visible.length > 8 ? 2 : 1;
          if (i % step !== 0 && i !== visible.length - 1) return null;
          const coord = coords[i];
          return (
            <text
              key={p.year}
              x={coord.x}
              y={H - 10}
              textAnchor="middle"
              fontSize="15"
              fontWeight="800"
              className={p.index === active ? "fill-amber" : "fill-ink"}
            >
              {p.year}
            </text>
          );
        })}
      </svg>
      <p className="text-[11px] text-dim">Seret untuk menggeser · cubit/scroll atau tombol +/− untuk zoom</p>
    </div>
  );
}
