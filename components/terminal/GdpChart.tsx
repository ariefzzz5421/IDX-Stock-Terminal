"use client";

import { useMemo, useRef, useState } from "react";

type Point = { year: number; gdp: number; growth: number | null };

const W = 720;
const H = 240;
const PAD = { top: 16, right: 16, bottom: 28, left: 16 };

function fmtGdp(value: number): string {
  return value >= 1e12
    ? `US$ ${(value / 1e12).toLocaleString("id-ID", { maximumFractionDigits: 2 })} T`
    : `US$ ${(value / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 0 })} M`;
}

/** Interactive GDP line chart — hover/tap scrubs year, GDP and real growth. */
export function GdpChart({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number>(points.length - 1);
  const svgRef = useRef<SVGSVGElement>(null);

  const { path, area, coords } = useMemo(() => {
    const min = Math.min(...points.map((p) => p.gdp)) * 0.92;
    const max = Math.max(...points.map((p) => p.gdp)) * 1.03;
    const x = (i: number) => PAD.left + (i / Math.max(1, points.length - 1)) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
    const coords = points.map((p, i) => ({ x: x(i), y: y(p.gdp) }));
    const path = coords.map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const area = `${path} L${coords[coords.length - 1].x},${H - PAD.bottom} L${coords[0].x},${H - PAD.bottom} Z`;
    return { path, area, coords };
  }, [points]);

  function scrub(clientX: number) {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return;
    const ratio = (clientX - rect.left) / rect.width;
    const index = Math.round(ratio * (points.length - 1));
    setActive(Math.max(0, Math.min(points.length - 1, index)));
  }

  const point = points[active];
  const coord = coords[active];

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-display text-lg font-bold tabular-nums text-ink-hi">{point.year}</span>
        <span className="font-display text-lg font-bold tabular-nums text-amber">{fmtGdp(point.gdp)}</span>
        <span className={`text-sm font-bold tabular-nums ${(point.growth ?? 0) >= 0 ? "text-up" : "text-down"}`}>
          {point.growth == null ? "—" : `${point.growth >= 0 ? "+" : ""}${point.growth.toLocaleString("id-ID", { maximumFractionDigits: 2 })}%`}
          <span className="ml-1 font-normal text-dim">pertumbuhan riil</span>
        </span>
      </div>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none"
        role="img"
        aria-label={`Grafik garis GDP Indonesia ${points[0]?.year} sampai ${points[points.length - 1]?.year}`}
        onPointerMove={(e) => scrub(e.clientX)}
        onPointerDown={(e) => scrub(e.clientX)}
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
        <line x1={coord.x} x2={coord.x} y1={PAD.top} y2={H - PAD.bottom} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="4 4" className="text-dim" />
        <circle cx={coord.x} cy={coord.y} r="6" fill="#f59e0b" stroke="#0b0e14" strokeWidth="2" />
        {points.map((p, i) =>
          i % 3 === 0 || i === points.length - 1 ? (
            <text key={p.year} x={coords[i].x} y={H - 8} textAnchor="middle" fontSize="11" className="fill-dim tabular-nums">
              {p.year}
            </text>
          ) : null,
        )}
      </svg>
    </div>
  );
}
