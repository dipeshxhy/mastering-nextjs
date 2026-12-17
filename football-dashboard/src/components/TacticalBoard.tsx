"use client";

import { useRef, useState } from "react";
import { Layers, Move, RotateCcw, ShieldCheck } from "lucide-react";
import type { MatchAnalysis, TeamSide } from "@/types/football";

interface TacticalBoardProps {
  match: MatchAnalysis;
}

interface BoardCoord {
  x: number; // 0..100 full pitch
  y: number; // 0..100 full pitch
}

function buildInitialPositions(match: MatchAnalysis): Record<string, BoardCoord> {
  const map: Record<string, BoardCoord> = {};
  for (const p of match.players) {
    if (!p.starter) continue;
    if (p.team === "home") {
      // Home occupies left half -> compressed slightly so both teams fit cleanly on full pitch
      map[p.id] = {
        x: Math.max(6, Math.min(62, p.avgX * 0.72)),
        y: p.avgY,
      };
    } else {
      // Away mirrored from right goal
      map[p.id] = {
        x: Math.min(94, Math.max(38, 100 - p.avgX * 0.72)),
        y: 100 - p.avgY,
      };
    }
  }
  return map;
}

const PRESET_OFFSETS: Record<
  "match_avg" | "high_press" | "mid_block" | "box_midfield",
  { label: string; shiftX: number; compactY: number }
> = {
  match_avg: { label: "Match Avg Positions", shiftX: 0, compactY: 1 },
  high_press: { label: "High Press Trap", shiftX: 12, compactY: 0.92 },
  mid_block: { label: "Compact 4-4-2 Block", shiftX: -8, compactY: 0.78 },
  box_midfield: { label: "3-2-4-1 Build-up", shiftX: 6, compactY: 0.88 },
};

export function TacticalBoard({ match }: TacticalBoardProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [positions, setPositions] = useState<Record<string, BoardCoord>>(() =>
    buildInitialPositions(match)
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showCorridors, setShowCorridors] = useState(true);
  const [activeTeamBoard, setActiveTeamBoard] = useState<TeamSide | "both">(
    "both"
  );
  const [activePreset, setActivePreset] =
    useState<keyof typeof PRESET_OFFSETS>("match_avg");

  const starters = match.players.filter((p) => p.starter);

  const applyPreset = (presetKey: keyof typeof PRESET_OFFSETS) => {
    setActivePreset(presetKey);
    const base = buildInitialPositions(match);
    const cfg = PRESET_OFFSETS[presetKey];
    const next: Record<string, BoardCoord> = {};

    for (const p of starters) {
      const origin = base[p.id];
      if (!origin) continue;
      const isGk = p.position === "GK";
      const dir = p.team === "home" ? 1 : -1;
      const shiftedX = isGk
        ? origin.x
        : Math.max(8, Math.min(92, origin.x + dir * cfg.shiftX));
      const centeredY = 50 + (origin.y - 50) * cfg.compactY;
      next[p.id] = { x: shiftedX, y: centeredY };
    }
    setPositions(next);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setPositions((prev) => ({
      ...prev,
      [draggingId]: {
        x: Math.max(4, Math.min(96, xPct)),
        y: Math.max(6, Math.min(94, yPct)),
      },
    }));
  };

  const visibleStarters = starters.filter(
    (p) => activeTeamBoard === "both" || p.team === activeTeamBoard
  );

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5">
        {/* Controls */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Move className="h-4 w-4 text-emerald-400" />
              <h2 className="text-base font-semibold tracking-tight text-white">
                Interactive Tactical Whiteboard &amp; Formations
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-400">
              Drag any player token to simulate pressing traps, half-space overloads, or rest-defense spacing
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Team toggle */}
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1 text-xs">
              {(["both", "home", "away"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setActiveTeamBoard(side)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    activeTeamBoard === side
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {side === "both"
                    ? "Both XIs"
                    : side === "home"
                      ? match.home.code
                      : match.away.code}
                </button>
              ))}
            </div>

            {/* Half-space corridors toggle */}
            <button
              type="button"
              onClick={() => setShowCorridors(!showCorridors)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                showCorridors
                  ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-800 bg-[#070B14] text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              5-Lane Corridors
            </button>

            <button
              type="button"
              onClick={() => applyPreset("match_avg")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-700 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Formation Phase Presets */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
            Tactical Phase Preset:
          </span>
          {(
            Object.keys(PRESET_OFFSETS) as Array<keyof typeof PRESET_OFFSETS>
          ).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                activePreset === key
                  ? "border-sky-500/40 bg-sky-500/15 text-sky-300"
                  : "border-slate-800 bg-[#080D18] text-slate-400 hover:text-slate-200"
              }`}
            >
              {PRESET_OFFSETS[key].label}
            </button>
          ))}
        </div>

        {/* Interactive Pitch SVG */}
        <div className="overflow-hidden rounded-xl border border-emerald-900/40 bg-[#071612]">
          <svg
            ref={svgRef}
            viewBox="0 0 1000 620"
            className="block h-auto w-full touch-none select-none"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
          >
            <rect width={1000} height={620} fill="#071612" />

            {/* 5 Tactical Corridors (Wings, Half-Spaces, Central Lane) */}
            {showCorridors && (
              <g className="pointer-events-none">
                <rect
                  x={25}
                  y={25}
                  width={950}
                  height={114}
                  fill="rgba(56, 189, 248, 0.04)"
                />
                <rect
                  x={25}
                  y={139}
                  width={950}
                  height={114}
                  fill="rgba(16, 185, 129, 0.07)"
                />
                <rect
                  x={25}
                  y={253}
                  width={950}
                  height={114}
                  fill="rgba(148, 163, 184, 0.03)"
                />
                <rect
                  x={25}
                  y={367}
                  width={950}
                  height={114}
                  fill="rgba(16, 185, 129, 0.07)"
                />
                <rect
                  x={25}
                  y={481}
                  width={950}
                  height={114}
                  fill="rgba(56, 189, 248, 0.04)"
                />
                {[139, 253, 367, 481].map((lineY) => (
                  <line
                    key={lineY}
                    x1={25}
                    y1={lineY}
                    x2={975}
                    y2={lineY}
                    stroke="rgba(16, 185, 129, 0.2)"
                    strokeDasharray="6 6"
                  />
                ))}
                <text
                  x={40}
                  y={156}
                  className="fill-emerald-400/50 text-[10px] font-semibold uppercase tracking-widest"
                >
                  Left Half-Space
                </text>
                <text
                  x={40}
                  y={384}
                  className="fill-emerald-400/50 text-[10px] font-semibold uppercase tracking-widest"
                >
                  Right Half-Space
                </text>
              </g>
            )}

            {/* Pitch Markings */}
            <g
              stroke="rgba(226, 232, 240, 0.3)"
              strokeWidth={1.6}
              fill="none"
              className="pointer-events-none"
            >
              <rect x={25} y={25} width={950} height={570} />
              <line x1={500} y1={25} x2={500} y2={595} />
              <circle cx={500} cy={310} r={78} />
              <rect x={25} y={135} width={150} height={350} />
              <rect x={825} y={135} width={150} height={350} />
            </g>

            {/* Draggable Players */}
            {visibleStarters.map((player) => {
              const coord = positions[player.id] ?? { x: 50, y: 50 };
              const cx = (coord.x / 100) * 1000;
              const cy = (coord.y / 100) * 620;
              const isHome = player.team === "home";
              const isDragging = draggingId === player.id;

              return (
                <g
                  key={player.id}
                  onPointerDown={(e) => {
                    e.currentTarget.releasePointerCapture?.(e.pointerId);
                    setDraggingId(player.id);
                  }}
                  className="cursor-grab active:cursor-grabbing"
                >
                  {isDragging && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={27}
                      fill="none"
                      stroke="#FBBF24"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={19}
                    fill={isHome ? "#10B981" : "#38BDF8"}
                    fillOpacity={0.92}
                    stroke="#070B12"
                    strokeWidth={2.5}
                  />
                  <text
                    x={cx}
                    y={cy + 4}
                    textAnchor="middle"
                    className="pointer-events-none fill-slate-950 font-mono text-[12px] font-bold"
                  >
                    {player.number}
                  </text>
                  <rect
                    x={cx - 34}
                    y={cy + 22}
                    width={68}
                    height={16}
                    rx={4}
                    fill="rgba(7, 11, 18, 0.85)"
                  />
                  <text
                    x={cx}
                    y={cy + 33}
                    textAnchor="middle"
                    className="pointer-events-none fill-slate-100 text-[10px] font-medium"
                  >
                    {player.shortName}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Side-by-Side Lineup & Tactical Setup Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        {(["home", "away"] as const).map((side) => {
          const team = side === "home" ? match.home : match.away;
          const teamPlayers = starters.filter((p) => p.team === side);
          return (
            <section
              key={side}
              className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-xl"
            >
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className={`h-4 w-4 ${
                      side === "home" ? "text-emerald-400" : "text-sky-400"
                    }`}
                  />
                  <h3 className="text-sm font-semibold text-white">
                    {team.name} · {team.formation}
                  </h3>
                </div>
                <span className="text-xs text-slate-400">
                  Mgr: {team.manager}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                {teamPlayers.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800/80 bg-[#080D18] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-400">
                        {p.number}
                      </span>
                      <div>
                        <div className="font-medium text-white">
                          {p.shortName}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {p.position} · {p.role}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                        p.rating >= 8.0
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-slate-800 text-slate-300"
                      }`}
                    >
                      {p.rating.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
