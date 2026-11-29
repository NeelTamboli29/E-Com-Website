"use client";

import { useState, type FormEvent } from "react";
import {
  buildCustomSalesSeries,
  SALES_SERIES,
  type SalesRange,
} from "@/components/dashboard/dashboardData";

const RANGES: SalesRange[] = ["Week", "Month", "Year", "Custom"];

export function SalesTrendsChart() {
  const [range, setRange] = useState<SalesRange>("Week");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const [draftStart, setDraftStart] = useState("2026-11-15");
  const [draftEnd, setDraftEnd] = useState("2026-11-29");
  const [appliedRange, setAppliedRange] = useState({
    start: "2026-11-15",
    end: "2026-11-29",
  });
  const [dateError, setDateError] = useState<string | null>(null);

  const series =
    range === "Custom"
      ? buildCustomSalesSeries(appliedRange.start, appliedRange.end)
      : SALES_SERIES[range];

  const points = series.points;
  const maxVal = Math.max(...points.map((p) => p.value));
  const minVal = Math.min(...points.map((p) => p.value));
  const span = Math.max(maxVal - minVal, 1);

  const width = 640;
  const height = 210;
  const padX = 24;
  const padTop = 26;
  const padBottom = 30;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? padX + chartW / 2
        : padX + (idx / (points.length - 1)) * chartW;
    const norm = (pt.value - minVal) / span;
    const y = padTop + chartH - norm * (chartH * 0.72) - chartH * 0.14;
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((c, i) => {
      if (i === 0) return `M ${c.x} ${c.y}`;
      const prev = coords[i - 1];
      const cx = (prev.x + c.x) / 2;
      return `C ${cx} ${prev.y}, ${cx} ${c.y}, ${c.x} ${c.y}`;
    })
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padBottom} L ${coords[0].x} ${height - padBottom} Z`;

  function handleApplyCustomRange(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draftStart || !draftEnd) {
      setDateError("Select both start and end dates.");
      return;
    }
    if (draftStart > draftEnd) {
      setDateError("Start date must be before or equal to end date.");
      return;
    }
    setDateError(null);
    setHoveredIndex(null);
    setAppliedRange({ start: draftStart, end: draftEnd });
  }

  return (
    <section className="flex min-w-0 flex-col rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5 xl:col-span-2">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold text-slate-100">
            Daily &amp; Monthly Sales Trends
          </h2>
          <p className="mt-1 text-xs text-slate-400">{series.subtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Sales trend range"
          className="inline-flex flex-wrap items-center rounded-lg border border-white/8 bg-[#0b1020]/90 p-0.5"
        >
          {RANGES.map((item) => {
            const active = item === range;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setRange(item);
                  setHoveredIndex(null);
                  setDateError(null);
                }}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? "border border-cyan-400/35 bg-cyan-500/18 text-cyan-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                    : "border border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {range === "Custom" && (
        <form
          onSubmit={handleApplyCustomRange}
          className="mt-4 flex flex-col gap-2.5 rounded-[10px] border border-white/8 bg-[#0b1020]/70 p-3 sm:flex-row sm:flex-wrap sm:items-end"
        >
          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:min-w-[140px]">
            <label
              htmlFor="sales-start-date"
              className="text-[11px] font-medium text-slate-400"
            >
              From Date
            </label>
            <input
              id="sales-start-date"
              type="date"
              value={draftStart}
              onChange={(e) => {
                setDraftStart(e.target.value);
                setDateError(null);
              }}
              className="h-9 w-full rounded-lg border border-white/10 bg-[#111729] px-2.5 text-xs text-slate-100 [color-scheme:dark] outline-none transition focus:border-cyan-400/50"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-1 sm:min-w-[140px]">
            <label
              htmlFor="sales-end-date"
              className="text-[11px] font-medium text-slate-400"
            >
              To Date
            </label>
            <input
              id="sales-end-date"
              type="date"
              value={draftEnd}
              onChange={(e) => {
                setDraftEnd(e.target.value);
                setDateError(null);
              }}
              className="h-9 w-full rounded-lg border border-white/10 bg-[#111729] px-2.5 text-xs text-slate-100 [color-scheme:dark] outline-none transition focus:border-cyan-400/50"
            />
          </div>

          <button
            type="submit"
            className="h-9 shrink-0 cursor-pointer rounded-lg border border-cyan-400/35 bg-cyan-500/18 px-3.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/28"
          >
            Fetch Data
          </button>

          {dateError && (
            <p role="alert" className="w-full text-[11.5px] text-rose-400">
              {dateError}
            </p>
          )}
        </form>
      )}

      <div className="relative mt-5 flex-1">
        {/* 3 horizontal gridlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-5 bottom-8 flex flex-col justify-between"
        >
          <div className="border-t border-white/6" />
          <div className="border-t border-white/6" />
          <div className="border-t border-white/6" />
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="relative z-10 h-[175px] w-full overflow-visible sm:h-[210px]"
          role="img"
          aria-label={`Sales trend chart for ${range}`}
        >
          <defs>
            <linearGradient id="salesLineGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="55%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <path d={areaPath} fill="url(#salesAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="url(#salesLineGrad)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />

          {coords.map((pt, idx) => {
            const isHovered = hoveredIndex === idx;
            const showLabel = coords.length <= 9 || idx % 2 === 0 || idx === coords.length - 1;
            return (
              <g
                key={`${pt.label}-${idx}`}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                onClick={() =>
                  setHoveredIndex((prev) => (prev === idx ? null : idx))
                }
                className="cursor-pointer"
              >
                <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5 : 3.5}
                  fill="#0b1020"
                  stroke="#38bdf8"
                  strokeWidth={isHovered ? 2.5 : 2}
                />
                {showLabel && (
                  <text
                    x={pt.x}
                    y={height - 8}
                    textAnchor="middle"
                    className="fill-slate-400 text-[12px] sm:text-[11px]"
                  >
                    {pt.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hoveredIndex !== null && coords[hoveredIndex] && (
          <div className="pointer-events-none absolute top-1 right-2 z-20 rounded-lg border border-cyan-400/30 bg-[#0b1020]/95 px-2.5 py-1 text-xs font-medium text-slate-100 shadow-lg">
            <span className="text-slate-400">{coords[hoveredIndex].label}: </span>
            <span className="text-cyan-300">
              ${coords[hoveredIndex].value.toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
