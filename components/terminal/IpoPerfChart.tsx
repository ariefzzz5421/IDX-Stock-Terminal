"use client";

import { useLayoutEffect, useRef } from "react";
import { AreaSeries, createChart, type IChartApi, type ISeriesApi, type Time } from "lightweight-charts";

export type PerfPoint = { time: string; value: number };

/** Price performance since the IPO listing date, with the IPO price as a
 * dashed baseline. Closes come from Yahoo Finance (^JKSE-style v8 series for
 * the ticker), fetched server-side. */
export function IpoPerfChart({ points, ipoPrice }: { points: PerfPoint[]; ipoPrice: number | null }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || points.length === 0) return;
    const styles = getComputedStyle(document.documentElement);
    const read = (token: string) => styles.getPropertyValue(token).trim();
    const grid = read("--color-rule") || "#1b202b";
    const text = read("--color-dim") || "#919bad";
    const last = points[points.length - 1]?.value ?? 0;
    const positive = ipoPrice == null || last >= ipoPrice;
    const line = positive ? read("--color-up") || "#2bd97c" : read("--color-down") || "#ff4b57";

    const chart = createChart(container, {
      layout: { background: { color: "transparent" }, textColor: text, fontFamily: "var(--font-mono)", fontSize: 10, attributionLogo: false },
      grid: { vertLines: { color: grid }, horzLines: { color: grid } },
      rightPriceScale: { borderColor: grid },
      timeScale: { borderColor: grid, timeVisible: false, secondsVisible: false },
      autoSize: true,
    });
    const series = chart.addSeries(AreaSeries, {
      lineColor: line,
      lineWidth: 2,
      topColor: positive ? "rgba(43, 217, 124, 0.28)" : "rgba(255, 75, 87, 0.28)",
      bottomColor: "rgba(0, 0, 0, 0)",
      priceFormat: { type: "price", precision: 0, minMove: 1 },
    });
    series.setData(points.map((point) => ({ time: point.time as Time, value: point.value })));
    if (ipoPrice != null && ipoPrice > 0) {
      series.createPriceLine({
        price: ipoPrice,
        color: read("--color-amber") || "#ffc46b",
        lineWidth: 1,
        lineStyle: 2,
        axisLabelVisible: true,
        title: "Harga IPO",
      });
    }
    chart.timeScale().fitContent();
    chartRef.current = chart;
    seriesRef.current = series;
    return () => {
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
    };
  }, [points, ipoPrice]);

  if (points.length === 0) {
    return <p className="px-4 py-8 text-sm text-dim">Seri harga sejak listing tidak tersedia dari Yahoo Finance.</p>;
  }
  return <div ref={containerRef} className="h-[280px] w-full sm:h-[320px]" />;
}
