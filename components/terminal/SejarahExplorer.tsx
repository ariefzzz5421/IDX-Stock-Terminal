"use client";

import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  AreaSeries,
  PriceScaleMode,
  createChart,
  createSeriesMarkers,
  type IChartApi,
  type ISeriesApi,
  type ISeriesMarkersPluginApi,
  type SeriesMarker,
  type Time,
} from "lightweight-charts";
import {
  CATEGORY_COLORS,
  type HistoryCategory,
  type IhsgPoint,
  type SejarahEventView,
} from "@/lib/idx-history-data";

const CATEGORIES = Object.keys(CATEGORY_COLORS) as HistoryCategory[];

const LEVEL_FMT = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DATE_FMT = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const MONTH_FMT = new Intl.DateTimeFormat("id-ID", { month: "short", year: "numeric", timeZone: "UTC" });

function fmtLevel(value: number | null | undefined): string {
  return value == null || !Number.isFinite(value) ? "—" : LEVEL_FMT.format(value);
}
function fmtDate(iso: string): string {
  return DATE_FMT.format(new Date(`${iso}T12:00:00+07:00`));
}
function fmtMonth(time: string): string {
  return MONTH_FMT.format(new Date(`${time}T12:00:00Z`));
}
function eventDateLabel(event: SejarahEventView): string {
  return event.dateLabel ?? fmtDate(event.date);
}
/** Shift an ISO date by whole months, returned as an ISO date string. */
function shiftMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const shifted = new Date(Date.UTC(y, m - 1 + months, Math.min(d, 28)));
  return shifted.toISOString().slice(0, 10);
}

/**
 * lightweight-charts hands back times in whatever shape its time scale
 * normalised them to — string, UTCTimestamp, or a BusinessDay object.
 * Normalise all three to an ISO date string before comparing with the
 * series data (comparing the raw value silently never matches).
 */
function timeToIso(time: Time): string {
  if (typeof time === "string") return time;
  if (typeof time === "number") return new Date(time * 1000).toISOString().slice(0, 10);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${time.year}-${pad(time.month)}-${pad(time.day)}`;
}

/** Absolute distance in days between two ISO dates. */
function dayDistance(a: string, b: string): number {
  return Math.abs(new Date(`${a}T00:00:00Z`).getTime() - new Date(`${b}T00:00:00Z`).getTime()) / 86_400_000;
}

function chartPalette() {
  const styles = getComputedStyle(document.documentElement);
  const read = (token: string) => styles.getPropertyValue(token).trim();
  return {
    grid: read("--color-rule") || "#1b202b",
    text: read("--color-dim") || "#919bad",
    cyan: read("--color-cyan") || "#47a8d8",
  };
}

export function SejarahExplorer({ points, events }: { points: IhsgPoint[]; events: SejarahEventView[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);
  const markersRef = useRef<ISeriesMarkersPluginApi<Time> | null>(null);

  const [activeCats, setActiveCats] = useState<Record<HistoryCategory, boolean>>(
    () => Object.fromEntries(CATEGORIES.map((cat) => [cat, true])) as Record<HistoryCategory, boolean>,
  );
  const [scale, setScale] = useState<"linear" | "log">("linear");
  const [selected, setSelected] = useState<number | null>(null);
  const [hover, setHover] = useState<IhsgPoint | null>(null);
  /* Floating card that follows the crosshair (scrub) — the Crypto Bros
   * /moment pattern: title + date + level right at the marker. */
  const [hoverTip, setHoverTip] = useState<{ x: number; y: number; time: string; value: number } | null>(null);
  /* Same card, pinned to the selected event's marker when not scrubbing. */
  const [pinnedTip, setPinnedTip] = useState<{ x: number; y: number; eventIdx: number } | null>(null);
  const selectedRef = useRef<number | null>(null);
  const pinnedUpdaterRef = useRef<(() => void) | null>(null);

  const lastPoint = points[points.length - 1] ?? null;
  const selectedEvent = selected != null ? events[selected] : null;

  const markers = useMemo<SeriesMarker<Time>[]>(
    () =>
      events.flatMap((event, idx) =>
        event.markerTime != null && activeCats[event.category]
          ? [
              {
                time: event.markerTime as Time,
                position: "inBar" as const,
                shape: "circle" as const,
                color: CATEGORY_COLORS[event.category],
                size: idx === selected ? 2.6 : 1.6,
              },
            ]
          : [],
      ),
    [events, activeCats, selected],
  );

  /* Chart lifecycle: created once for the loaded series. */
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container || points.length === 0) return;
    const palette = chartPalette();
    const chart = createChart(container, {
      layout: { background: { color: "transparent" }, textColor: palette.text, fontFamily: "var(--font-mono)", fontSize: 10, attributionLogo: false },
      grid: { vertLines: { color: palette.grid }, horzLines: { color: palette.grid } },
      rightPriceScale: { borderColor: palette.grid },
      timeScale: { borderColor: palette.grid, timeVisible: false, secondsVisible: false },
      crosshair: { vertLine: { color: palette.cyan, labelBackgroundColor: palette.cyan }, horzLine: { color: palette.cyan, labelBackgroundColor: palette.cyan } },
      autoSize: true,
      /* Scrub pattern: a one-finger horizontal drag on touch moves the
       * crosshair along the line instead of panning, so the floating card
       * can be dragged left/right across events. Desktop keeps drag-pan;
       * wheel + pinch zoom stay available on both. */
      handleScroll: { mouseWheel: true, pressedMouseMove: true, horzTouchDrag: false, vertTouchDrag: false },
      handleScale: { mouseWheel: true, pinch: true, axisPressedMouseMove: true, axisDoubleClickReset: true },
    });
    const series = chart.addSeries(AreaSeries, {
      lineColor: palette.cyan,
      lineWidth: 2,
      topColor: "rgba(71, 168, 216, 0.35)",
      bottomColor: "rgba(71, 168, 216, 0.02)",
      priceFormat: { type: "price", precision: 0, minMove: 1 },
    });
    series.setData(points.map((point) => ({ time: point.time as Time, value: point.value })));
    chart.timeScale().fitContent();

    chartRef.current = chart;
    seriesRef.current = series;
    markersRef.current = createSeriesMarkers(series, []);

    chart.subscribeCrosshairMove((param) => {
      const data = param.seriesData?.get(series) as { time: Time; value: number } | undefined;
      if (!data || !param.point) {
        setHover(null);
        setHoverTip(null);
        return;
      }
      const iso = timeToIso(data.time);
      setHover({ time: iso, value: data.value });
      const x = chart.timeScale().timeToCoordinate(data.time) ?? param.point.x;
      const y = series.priceToCoordinate(data.value) ?? param.point.y;
      setHoverTip({ x, y, time: iso, value: data.value });
    });

    /* Keep the pinned card glued to the selected event's marker while the
     * visible range moves (zoom, pan, focusEvent). */
    const updatePinned = () => {
      const idx = selectedRef.current;
      const event = idx != null ? events[idx] : null;
      if (!event?.markerTime) {
        setPinnedTip(null);
        return;
      }
      const point = points.find((p) => p.time.slice(0, 7) === event.markerTime!.slice(0, 7));
      if (!point) {
        setPinnedTip(null);
        return;
      }
      const x = chart.timeScale().timeToCoordinate(point.time as Time);
      const y = series.priceToCoordinate(point.value);
      if (x == null || y == null || x < -12 || x > container.clientWidth + 12) {
        setPinnedTip(null);
        return;
      }
      setPinnedTip({ x, y, eventIdx: idx! });
    };
    pinnedUpdaterRef.current = updatePinned;
    chart.timeScale().subscribeVisibleLogicalRangeChange(updatePinned);
    chart.subscribeClick((param) => {
      if (!param.time) return;
      const clicked = timeToIso(param.time);
      // Exact month first; otherwise the nearest event to the clicked point,
      // so clicking anywhere on the line always surfaces the closest story.
      let best = -1;
      let bestDistance = Number.POSITIVE_INFINITY;
      events.forEach((event, idx) => {
        if (!event.markerTime) return;
        const distance = dayDistance(event.markerTime, clicked);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = idx;
        }
      });
      if (best >= 0) setSelected(best);
    });

    return () => {
      chart.remove();
      chartRef.current = null;
      seriesRef.current = null;
      markersRef.current = null;
      pinnedUpdaterRef.current = null;
    };
    // Events are static props; the chart is built once from the series.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points]);

  /* Marker visibility follows the category filters. */
  useLayoutEffect(() => {
    markersRef.current?.setMarkers(markers);
  }, [markers]);

  /* Selection changes reposition the pinned card. */
  useLayoutEffect(() => {
    selectedRef.current = selected;
    pinnedUpdaterRef.current?.();
  }, [selected]);

  /* Linear / log price scale. */
  useLayoutEffect(() => {
    chartRef.current?.priceScale("right").applyOptions({
      mode: scale === "log" ? PriceScaleMode.Logarithmic : PriceScaleMode.Normal,
    });
  }, [scale]);

  const focusEvent = (event: SejarahEventView) => {
    const chart = chartRef.current;
    if (!chart) return;
    if (event.markerTime) {
      chart.timeScale().setVisibleRange({
        from: shiftMonths(event.markerTime, -30) as Time,
        to: shiftMonths(event.markerTime, 30) as Time,
      });
    } else {
      chart.timeScale().fitContent();
    }
  };

  const select = (idx: number) => {
    setSelected(idx);
    focusEvent(events[idx]);
  };
  /** Timeline clicks also bring the chart back into view on small screens,
   * where the detail card above the list would otherwise change off-screen. */
  const selectFromTimeline = (idx: number) => {
    select(idx);
    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        container.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  };
  const step = (dir: 1 | -1) => {
    if (events.length === 0) return;
    const next = selected == null ? (dir === 1 ? 0 : events.length - 1) : (selected + dir + events.length) % events.length;
    select(next);
  };

  const toggleCat = (cat: HistoryCategory) =>
    setActiveCats((prev) => ({ ...prev, [cat]: !prev[cat] }));
  const allOn = CATEGORIES.every((cat) => activeCats[cat]);

  /** Position a floating card beside a chart point, flipping sides near the
   * container edges so it never spills outside the chart. */
  const tipStyle = (x: number, y: number): CSSProperties => {
    const width = containerRef.current?.clientWidth ?? 0;
    const flipX = width > 0 && x > width * 0.56;
    const flipY = y < 96;
    return {
      left: x,
      top: y,
      transform: `translate(${flipX ? "calc(-100% - 12px)" : "12px"}, ${flipY ? "14px" : "calc(-100% - 14px)"})`,
    };
  };

  const tipCard = (event: SejarahEventView | null, time: string, value: number, pinned: boolean) => (
    <div
      className={`pointer-events-none absolute z-10 w-60 max-w-[calc(100%-16px)] border bg-panel-hi px-3 py-2 shadow-xl ${
        pinned ? "border-amber/70" : "border-rule"
      }`}
      style={tipStyle(
        pinned && pinnedTip ? pinnedTip.x : (hoverTip?.x ?? 0),
        pinned && pinnedTip ? pinnedTip.y : (hoverTip?.y ?? 0),
      )}
    >
      {event ? (
        <>
          <p className="flex items-start gap-1.5 text-xs font-bold leading-snug text-ink-hi">
            <span className="mt-1 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[event.category] }} aria-hidden="true" />
            <span className="line-clamp-2">{event.title}</span>
          </p>
          <p className="mt-1 text-[11px] tabular-nums text-dim">
            {fmtDate(event.date)} · {fmtLevel(event.ihsg ?? event.monthValue)}
          </p>
        </>
      ) : (
        <>
          <p className="text-xs font-bold text-ink-hi">{fmtMonth(time)}</p>
          <p className="mt-0.5 text-[11px] tabular-nums text-dim">Penutupan {fmtLevel(value)}</p>
        </>
      )}
    </div>
  );

  const detailLevel = (event: SejarahEventView): { label: string; value: string } => {
    if (event.ihsg != null) return { label: "IHSG saat itu", value: fmtLevel(event.ihsg) };
    if (event.monthValue != null) return { label: `Penutupan ${fmtMonth(event.date)}`, value: fmtLevel(event.monthValue) };
    return { label: "IHSG", value: "belum diperkenalkan" };
  };

  return (
    <div>
      {/* Controls: category filters + scale toggle (pattern follows the reference chart). */}
      <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
        <button
          type="button"
          onClick={() => setActiveCats(Object.fromEntries(CATEGORIES.map((cat) => [cat, true])) as Record<HistoryCategory, boolean>)}
          className={`border px-2.5 py-1.5 text-micro font-bold uppercase tracking-[0.08em] transition-colors ${allOn ? "border-amber text-amber" : "border-rule text-dim hover:text-ink-hi"}`}
        >
          Semua
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={activeCats[cat]}
            onClick={() => toggleCat(cat)}
            className={`flex items-center gap-1.5 border px-2.5 py-1.5 text-micro font-bold uppercase tracking-[0.08em] transition-opacity ${activeCats[cat] ? "border-rule text-ink" : "border-rule text-dim opacity-45 hover:opacity-80"}`}
          >
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[cat] }} aria-hidden="true" />
            {cat}
          </button>
        ))}
        <span className="ml-auto flex overflow-hidden border border-rule">
          {(["linear", "log"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={scale === mode}
              onClick={() => setScale(mode)}
              className={`px-3 py-1.5 text-micro font-bold uppercase tracking-[0.08em] ${scale === mode ? "bg-cyan/20 text-cyan" : "text-dim hover:text-ink-hi"}`}
            >
              {mode === "linear" ? "Linear" : "Log"}
            </button>
          ))}
        </span>
      </div>

      {/* Readout */}
      <p className="px-4 pt-3 text-sm tabular-nums text-ink">
        {hover ? (
          <>
            {fmtMonth(hover.time)} · <strong className="text-ink-hi">{fmtLevel(hover.value)}</strong>
            {(() => {
              const hoverEvent = events.find(
                (event) => event.markerTime != null && event.markerTime.slice(0, 7) === hover.time.slice(0, 7),
              );
              return hoverEvent ? <span className="text-dim"> · {hoverEvent.title} — klik untuk detail</span> : null;
            })()}
          </>
        ) : lastPoint ? (
          <>{fmtDate(lastPoint.time)} · <strong className="text-ink-hi">{fmtLevel(lastPoint.value)}</strong> <span className="text-dim">· penutupan bulanan terakhir</span></>
        ) : (
          "Seri IHSG tidak tersedia"
        )}
      </p>

      {/* Chart + floating scrub/selection cards */}
      {points.length > 0 ? (
        <div className="relative">
          <div ref={containerRef} className="h-[380px] w-full sm:h-[460px]" />
          {hoverTip
            ? tipCard(
                events.find(
                  (event) => event.markerTime != null && event.markerTime.slice(0, 7) === hoverTip.time.slice(0, 7),
                ) ?? null,
                hoverTip.time,
                hoverTip.value,
                false,
              )
            : pinnedTip && events[pinnedTip.eventIdx]
              ? tipCard(events[pinnedTip.eventIdx], "", 0, true)
              : null}
        </div>
      ) : (
        <p className="px-4 py-10 text-sm leading-relaxed text-dim">
          Seri bulanan IHSG tidak dapat dimuat saat ini — linimasa peristiwa tetap tersedia di bawah.
        </p>
      )}

      {/* Stepper + selected event detail */}
      <div className="border-t border-rule px-4 py-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => step(-1)} className="border border-rule px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-panel-hi hover:text-ink-hi">
            ‹ Prev
          </button>
          <span className="flex-1 text-center text-xs tabular-nums text-dim">
            {selected != null ? `${selected + 1} / ${events.length}` : `— / ${events.length}`}
          </span>
          <button type="button" onClick={() => step(1)} className="border border-rule px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-panel-hi hover:text-ink-hi">
            Next ›
          </button>
        </div>

        {selectedEvent ? (
          <article className="mt-4">
            <p className="flex flex-wrap items-center gap-2 text-micro uppercase tracking-[0.1em] text-dim">
              <span className="flex items-center gap-1.5 font-bold" style={{ color: CATEGORY_COLORS[selectedEvent.category] }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[selectedEvent.category] }} aria-hidden="true" />
                {selectedEvent.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{eventDateLabel(selectedEvent)}</span>
              <span aria-hidden="true">·</span>
              <span>{detailLevel(selectedEvent).label}: <strong className="text-ink-hi">{detailLevel(selectedEvent).value}</strong></span>
            </p>
            <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-ink-hi">{selectedEvent.title}</h3>
            <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink">{selectedEvent.description}</p>
          </article>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-dim">
            {points.length} penutupan bulanan · {points.length ? `${fmtMonth(points[0].time)} – ${fmtMonth(lastPoint!.time)}` : ""} · Geser jari atau kursor di sepanjang grafik untuk menelusuri nilai dan peristiwa, klik titik berwarna untuk detailnya, atau pakai Prev/Next dan linimasa di bawah.
          </p>
        )}
      </div>

      {/* Full timeline */}
      <div className="border-t border-rule">
        <p className="bg-panel-hi px-4 py-2.5 font-display text-micro font-bold uppercase tracking-[0.16em] text-amber">
          Linimasa lengkap · 1912–2026
        </p>
        <ol>
          {events.map((event, idx) => {
            const isActive = idx === selected;
            return (
              <li key={`${event.date}-${event.title}`} className="border-b border-rule/60 last:border-0">
                <button
                  type="button"
                  onClick={() => selectFromTimeline(idx)}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex w-full min-w-0 items-baseline gap-3 px-4 py-2.5 text-left transition-colors ${isActive ? "bg-amber/10" : "hover:bg-panel-hi"}`}
                >
                  <span className="mt-0.5 h-2 w-2 shrink-0 translate-y-0 rounded-full" style={{ backgroundColor: CATEGORY_COLORS[event.category] }} aria-hidden="true" />
                  <span className="w-24 shrink-0 text-[11px] tabular-nums text-dim">{eventDateLabel(event)}</span>
                  <span className={`min-w-0 flex-1 truncate text-xs sm:text-sm ${isActive ? "font-bold text-ink-hi" : "text-ink"}`} title={event.title}>
                    {event.title}
                  </span>
                  <span className="hidden shrink-0 text-micro uppercase tracking-[0.08em] text-dim sm:inline">{event.category}</span>
                  <span className="w-20 shrink-0 text-right text-xs tabular-nums text-ink">{fmtLevel(event.ihsg)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
