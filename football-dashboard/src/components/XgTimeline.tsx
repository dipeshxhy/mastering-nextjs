"use client";

import { useState } from "react";
import { Activity, Goal } from "lucide-react";
import type { MatchAnalysis, MatchPeriodFilter } from "@/types/football";
import { filterByPeriod } from "@/lib/tactical-utils";

interface XgTimelineProps {
  match: MatchAnalysis;
  periodFilter: MatchPeriodFilter;
}

export function XgTimeline({ match, periodFilter }: XgTimelineProps) {
  const [hoverMinute, setHoverMinute] = useState<number | null>(null);

  const points = match.timeline;
  const maxXg = Math.max(
    1.5,
    ...points.map((p) => Math.max(p.homeXgCumulative, p.awayXgCumulative))
  );

  const W = 720;
  const H_XG = 180;
  const H_MOM = 84;
  const PAD_L = 36;
  const PAD_R = 16;
  const PAD_T = 18;
  const PAD_B = 18;
  const INNER_W = W - PAD_L - PAD_R;
  const INNER_XG_H = H_XG - PAD_T - PAD_B;

  const minToX = (minute: number) => PAD_L + (minute / 94) * INNER_W;
  const xgToY = (xg: number) =>
    PAD_T + INNER_XG_H - (xg / maxXg) * INNER_XG_H;

  // Build step paths for cumulative xG
  const buildStepPath = (team: "home" | "away") => {
    if (points.length === 0) return "";
    let d = `M ${minToX(points[0].minute).toFixed(1)} ${xgToY(
      team === "home" ? points[0].homeXgCumulative : points[0].awayXgCumulative
    ).toFixed(1)}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      const prevVal =
        team === "home" ? prev.homeXgCumulative : prev.awayXgCumulative;
      const currVal =
        team === "home" ? curr.homeXgCumulative : curr.awayXgCumulative;
      d += ` L ${minToX(curr.minute).toFixed(1)} ${xgToY(prevVal).toFixed(1)}`;
      d += ` L ${minToX(curr.minute).toFixed(1)} ${xgToY(currVal).toFixed(1)}`;
    }
    return d;
  };

  const homePath = buildStepPath("home");
  const awayPath = buildStepPath("away");

  const homeColor = "#10B981";
  const awayColor = "#38BDF8";

  const goals = match.shots.filter((s) => s.outcome === "goal");

  const hoveredPoint =
    hoverMinute !== null
      ? points.reduce((best, curr) =>
          Math.abs(curr.minute - hoverMinute) <
          Math.abs(best.minute - hoverMinute)
            ? curr
            : best
        )
      : points[points.length - 1];

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h2 className="text-base font-semibold tracking-tight text-white">
              Cumulative xG &amp; Attack Momentum
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            Hover across timeline to inspect minute-by-minute xG flow &amp; territorial swings
          </p>
        </div>

        {/* Live Readout Pill */}
        {hoveredPoint && (
          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-1.5 font-mono text-xs">
            <span className="text-slate-400">{hoveredPoint.minute}&apos;</span>
            <span className="text-emerald-400">
              {match.home.code} {hoveredPoint.homeXgCumulative.toFixed(2)}
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-sky-400">
              {match.away.code} {hoveredPoint.awayXgCumulative.toFixed(2)}
            </span>
          </div>
        )}
      </div>

      {/* Cumulative xG SVG */}
      <div className="rounded-xl border border-slate-800/80 bg-[#070B14] p-2">
        <svg
          viewBox={`0 0 ${W} ${H_XG}`}
          className="block h-auto w-full"
          onMouseLeave={() => setHoverMinute(null)}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const relX = ((e.clientX - rect.left) / rect.width) * W;
            const minute = Math.max(
              0,
              Math.min(94, Math.round(((relX - PAD_L) / INNER_W) * 94))
            );
            setHoverMinute(minute);
          }}
        >
          {/* Horizontal Grid Lines */}
          {[0, 0.5, 1.0, 1.5, 2.0].map((val) => {
            if (val > maxXg + 0.1) return null;
            const y = xgToY(val);
            return (
              <g key={val}>
                <line
                  x1={PAD_L}
                  y1={y}
                  x2={W - PAD_R}
                  y2={y}
                  stroke="rgba(148, 163, 184, 0.12)"
                  strokeDasharray={val === 0 ? undefined : "3 4"}
                />
                <text
                  x={PAD_L - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px]"
                >
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Half-time divider */}
          <line
            x1={minToX(45)}
            y1={PAD_T}
            x2={minToX(45)}
            y2={H_XG - PAD_B}
            stroke="rgba(148, 163, 184, 0.25)"
            strokeDasharray="4 4"
          />
          <text
            x={minToX(45)}
            y={PAD_T - 5}
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[9px]"
          >
            HT
          </text>

          {/* Active Period Highlight */}
          {periodFilter !== "full" && (
            <rect
              x={
                periodFilter === "first_half"
                  ? minToX(0)
                  : periodFilter === "second_half"
                    ? minToX(45)
                    : minToX(75)
              }
              y={PAD_T}
              width={
                periodFilter === "first_half"
                  ? minToX(45) - minToX(0)
                  : periodFilter === "second_half"
                    ? minToX(94) - minToX(45)
                    : minToX(94) - minToX(75)
              }
              height={INNER_XG_H}
              fill="rgba(16, 185, 129, 0.06)"
            />
          )}

          {/* Away xG Line */}
          <path
            d={awayPath}
            fill="none"
            stroke={awayColor}
            strokeWidth={2.4}
            strokeLinejoin="round"
          />

          {/* Home xG Line */}
          <path
            d={homePath}
            fill="none"
            stroke={homeColor}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />

          {/* Goal Markers */}
          {goals.map((g) => {
            const pt =
              points.find((p) => p.minute >= g.minute) ??
              points[points.length - 1];
            const gx = minToX(g.minute);
            const gy = xgToY(
              g.team === "home" ? pt.homeXgCumulative : pt.awayXgCumulative
            );
            const inPeriod = filterByPeriod(g.minute, periodFilter);
            return (
              <g key={g.id} opacity={inPeriod ? 1 : 0.35}>
                <circle
                  cx={gx}
                  cy={gy}
                  r={6}
                  fill={g.team === "home" ? homeColor : awayColor}
                  stroke="#070B14"
                  strokeWidth={2}
                />
                <text
                  x={gx}
                  y={gy - 10}
                  textAnchor="middle"
                  className="fill-white font-mono text-[9px] font-bold"
                >
                  {g.minute}&apos;
                </text>
              </g>
            );
          })}

          {/* Hover Scrubber */}
          {hoverMinute !== null && (
            <line
              x1={minToX(hoverMinute)}
              y1={PAD_T}
              x2={minToX(hoverMinute)}
              y2={H_XG - PAD_B}
              stroke="rgba(248, 250, 252, 0.35)"
              strokeWidth={1.2}
            />
          )}
        </svg>

        {/* Momentum Strip */}
        <div className="mt-1 border-t border-slate-800/80 pt-1">
          <div className="mb-1 flex items-center justify-between px-2 text-[10px] text-slate-500">
            <span>Attack Momentum ({match.home.code} ↑ / {match.away.code} ↓)</span>
            <span className="font-mono">0&apos; — 45&apos; — 90&apos;</span>
          </div>
          <svg viewBox={`0 0 ${W} ${H_MOM}`} className="block h-auto w-full">
            <line
              x1={PAD_L}
              y1={H_MOM / 2}
              x2={W - PAD_R}
              y2={H_MOM / 2}
              stroke="rgba(148, 163, 184, 0.2)"
            />
            {points.map((pt) => {
              const barW = Math.max(4, INNER_W / points.length - 3);
              const bx = minToX(pt.minute) - barW / 2;
              const barH = (Math.abs(pt.momentum) / 65) * (H_MOM / 2 - 6);
              const isHome = pt.momentum >= 0;
              const by = isHome ? H_MOM / 2 - barH : H_MOM / 2;
              const active = filterByPeriod(pt.minute, periodFilter);
              return (
                <rect
                  key={pt.minute}
                  x={bx}
                  y={by}
                  width={barW}
                  height={Math.max(2, barH)}
                  rx={2}
                  fill={isHome ? homeColor : awayColor}
                  fillOpacity={active ? 0.85 : 0.25}
                />
              );
            })}
          </svg>
        </div>
      </div>

      {/* Goal Ticker */}
      <div className="mt-3 flex flex-wrap gap-2">
        {goals.map((g) => (
          <div
            key={g.id}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#080D18] px-2.5 py-1 text-xs"
          >
            <Goal
              className={`h-3.5 w-3.5 ${
                g.team === "home" ? "text-emerald-400" : "text-sky-400"
              }`}
            />
            <span className="font-mono font-semibold text-slate-200">
              {g.minute}&apos;
            </span>
            <span className="text-slate-300">{g.playerName}</span>
            <span className="font-mono text-[11px] text-slate-500">
              ({g.xg.toFixed(2)} xG)
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
