"use client";

import { useMemo, useState } from "react";
import type { ProceedUse } from "@/lib/e-ipo";
import { formatValue } from "@/lib/format";

const SLICE_COLORS = ["#47a8d8", "#2bd97c", "#ffc46b", "#b9a3ff", "#ff4b57", "#4dd0c4", "#8a93a6"];
const REMAINDER_COLOR = "#3a4152";

const PCT_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Slice = { label: string; pct: number; amount: number | null; approx: boolean; color: string; remainder: boolean };

function arcPath(cx: number, cy: number, rOuter: number, rInner: number, startAngle: number, endAngle: number): string {
  const polar = (r: number, angle: number) => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const;
  const [x1, y1] = polar(rOuter, startAngle);
  const [x2, y2] = polar(rOuter, endAngle);
  const [x3, y3] = polar(rInner, endAngle);
  const [x4, y4] = polar(rInner, startAngle);
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${large} 0 ${x4} ${y4} Z`;
}

/**
 * Interactive use-of-proceeds chart from the ringkasan prospektus.
 * Renders a donut when the prospectus states percentages covering the plan
 * (a stated remainder becomes the grey slice); falls back to amount bars when
 * the plan is amount-based (e.g. WBSA's fixed Rp215 billion acquisition).
 */
export function ProceedsDonut({ uses }: { uses: ProceedUse[] }) {
  const [hovered, setHovered] = useState<number | null>(null);

  const slices = useMemo<Slice[] | null>(() => {
    const withPct = uses.filter((use) => use.pct != null);
    const pctSum = withPct.reduce((sum, use) => sum + (use.pct ?? 0), 0);
    if (withPct.length === 0 || pctSum < 50) return null;
    const remainderRow = uses.find((use) => use.pct == null);
    const out: Slice[] = withPct.map((use, i) => ({
      label: use.label,
      pct: use.pct ?? 0,
      amount: use.amount,
      approx: Boolean(use.approx),
      color: SLICE_COLORS[i % SLICE_COLORS.length],
      remainder: false,
    }));
    if (pctSum < 99.5) {
      out.push({
        label: remainderRow?.label ?? "Sisa / lainnya",
        pct: Math.round((100 - pctSum) * 100) / 100,
        amount: remainderRow?.amount ?? null,
        approx: true,
        color: REMAINDER_COLOR,
        remainder: true,
      });
    }
    return out;
  }, [uses]);

  if (!slices) {
    /* Amount-based plan: horizontal bars where an amount exists. */
    const maxAmount = Math.max(...uses.map((use) => use.amount ?? 0), 0);
    return (
      <div className="flex flex-col gap-3 px-4 py-4">
        {uses.map((use, i) => (
          <div key={use.label}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 flex-1 text-xs leading-relaxed text-ink">
                <span className="mr-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }} aria-hidden="true" />
                {use.label}
              </p>
              <p className="shrink-0 text-xs font-bold tabular-nums text-ink-hi">
                {use.amount != null ? `${use.approx ? "±" : ""}${formatValue(use.amount)}` : use.pct != null ? `${use.approx ? "±" : ""}${PCT_FMT.format(use.pct)}%` : "sisa dana"}
              </p>
            </div>
            {use.amount != null && maxAmount > 0 ? (
              <div className="mt-1.5 h-2 w-full bg-rule/50">
                <div className="h-full" style={{ width: `${Math.max(2, (use.amount / maxAmount) * 100)}%`, backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }} />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  const size = 240;
  const center = size / 2;
  const rOuter = 108;
  const rInner = 68;
  let angle = -Math.PI / 2;
  const arcs = slices.map((slice) => {
    const start = angle;
    const sweep = (slice.pct / 100) * Math.PI * 2;
    angle += sweep;
    return { slice, path: arcPath(center, center, rOuter, rInner, start, start + Math.max(sweep - 0.012, 0.001)) };
  });
  const active = hovered != null ? slices[hovered] : null;

  return (
    <div className="flex flex-col gap-4 px-4 py-4 lg:flex-row lg:items-center">
      <div className="relative mx-auto shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label="Bagan penggunaan dana hasil IPO">
          {arcs.map(({ slice, path }, i) => (
            <path
              key={slice.label}
              d={path}
              fill={slice.color}
              opacity={hovered == null || hovered === i ? 1 : 0.35}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer transition-opacity"
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-10 text-center">
          <p className="font-display text-2xl font-bold tabular-nums text-ink-hi">
            {active ? `${active.approx ? "±" : ""}${PCT_FMT.format(active.pct)}%` : "100%"}
          </p>
          <p className="mt-1 line-clamp-3 text-[11px] leading-snug text-dim">
            {active ? active.label : "Penggunaan dana bersih"}
          </p>
        </div>
      </div>
      <ul className="min-w-0 flex-1">
        {slices.map((slice, i) => (
          <li
            key={slice.label}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            className={`flex cursor-pointer items-baseline gap-2.5 border-b border-rule/50 px-2 py-2 transition-colors last:border-0 ${hovered === i ? "bg-panel-hi" : ""}`}
          >
            <span className="h-2.5 w-2.5 shrink-0 translate-y-0.5 rounded-full" style={{ backgroundColor: slice.color }} aria-hidden="true" />
            <span className="min-w-0 flex-1 text-xs leading-relaxed text-ink">{slice.label}</span>
            <span className="shrink-0 text-right">
              <span className="block text-xs font-bold tabular-nums text-ink-hi">{slice.approx ? "±" : ""}{PCT_FMT.format(slice.pct)}%</span>
              {slice.amount != null ? <span className="block text-[11px] tabular-nums text-dim">{formatValue(slice.amount)}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
