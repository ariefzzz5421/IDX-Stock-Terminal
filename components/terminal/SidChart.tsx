"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { HistogramSeries, createChart, type IChartApi, type ISeriesApi, type Time } from "lightweight-charts";
import { SID_SERIES } from "@/lib/idx-history-data";

const COUNT_FMT = new Intl.NumberFormat("id-ID");
const JUTA_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const PCT_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "exceptZero" });

function timeToYear(time: Time): number {
  if (typeof time === "string") return Number(time.slice(0, 4));
  if (typeof time === "number") return new Date(time * 1000).getUTCFullYear();
  return time.year;
}

function growthPct(year: number): number | null {
  const idx = SID_SERIES.findIndex((point) => point.year === year);
  if (idx <= 0) return null;
  const prev = SID_SERIES[idx - 1].investors;
  return prev > 0 ? (SID_SERIES[idx].investors / prev - 1) * 100 : null;
}

/** Interactive year-by-year SID (investor) bars: hover reads the year out,
 * click pins it and shows the year-on-year growth below. */
export function SidChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Histogram"> | null>(null);
  const [hoveredYear, setHoveredYear] = useState<number | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const styles = getComputedStyle(document.documentElement);
    const read = (token: string) => styles.getPropertyValue(token).trim();
    const grid = read("--color-rule") || "#1b202b";
    const text = read("--color-dim") || "#919bad";
    const cyan = read("--color-cyan") || "#47a8d8";

    const chart = createChart(container, {
      layout: { background: { color: "transparent" }, textColor: text, fontFamily: "var(--font-mono)", fontSize: 10, attributionLogo: false },
      grid: { vertLines: { color: grid }, horzLines: { color: grid } },
      rightPriceScale: { borderColor: grid },
      timeScale: { borderColor: grid, timeVisible: false, secondsVisible: false },
      autoSize: true,
    });
    const series = chart.addSeries(HistogramSeries, {
      color: cyan,
      priceFormat: { type: "volume" },
      priceScaleId: "right",
    });
    series.setData(
      SID_SERIES.map((point) => ({ time: `${point.year}-01-01` as Time, value: point.investors })),
    );
    chart.timeScale().fitContent();
    chartRef.current = chart;
    seriesRef.current = series;

    chart.subscribeCrosshairMove((param) => {
      const data = param.seriesData?.get(series) as { time: Time } | undefined;
      setHoveredYear(data ? timeToYear(data.time) : null);
    });
    chart.subscribeClick((param) => {
      if (!param.time) return;
      const year = timeToYear(param.time);
      if (SID_SERIES.some((point) => point.year === year)) setSelectedYear(year);
    });

    return () => {
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  const activeYear = hoveredYear ?? selectedYear ?? SID_SERIES[SID_SERIES.length - 1].year;
  const active = SID_SERIES.find((point) => point.year === activeYear) ?? SID_SERIES[SID_SERIES.length - 1];
  const growth = growthPct(active.year);

  return (
    <div>
      <p className="px-4 pt-3 text-sm tabular-nums text-ink">
        Akhir {active.year} ·{" "}
        <strong className="text-ink-hi">
          {active.approx ? "±" : ""}
          {COUNT_FMT.format(active.investors)} investor
        </strong>{" "}
        <span className="text-dim">({active.approx ? "±" : ""}{JUTA_FMT.format(active.investors / 1_000_000)} juta SID)</span>
        {growth != null ? (
          <span className={growth >= 0 ? "text-up" : "text-down"}> · {PCT_FMT.format(growth)}% yoy</span>
        ) : null}
      </p>
      <div ref={containerRef} className="h-[260px] w-full sm:h-[300px]" />
      <div className="flex flex-wrap gap-1.5 border-t border-rule px-4 py-3">
        {SID_SERIES.map((point) => (
          <button
            key={point.year}
            type="button"
            onClick={() => setSelectedYear(point.year)}
            aria-pressed={selectedYear === point.year}
            className={`px-2 py-1 font-display text-[11px] font-bold tabular-nums transition-colors ${
              (selectedYear ?? active.year) === point.year && hoveredYear == null
                ? "bg-cyan/20 text-cyan"
                : "bg-panel-hi text-dim hover:text-ink-hi"
            }`}
          >
            {point.year}
          </button>
        ))}
      </div>
      {active.year === 2016 ? (
        <p className="border-t border-rule px-4 py-3 text-xs leading-relaxed text-dim">
          Lonjakan 2016 (+105,97%) sebagian besar peristiwa basis pencatatan: konsolidasi S-INVEST (Agustus 2016) dan
          KSEI menjadi SID Generator bagi investor SBN (Oktober 2016) — bukan pertumbuhan organik murni.
        </p>
      ) : null}
    </div>
  );
}
