"use client";

import { useState } from "react";
import { Crosshair, Grid3X3, Network, Sparkles } from "lucide-react";
import type {
  MatchAnalysis,
  MatchPeriodFilter,
  PitchZoneMetric,
  PlayerMatchStats,
  ShotEvent,
  TeamSide,
} from "@/types/football";
import { filterByPeriod } from "@/lib/tactical-utils";

type PitchMode = "shots" | "pass_network" | "zones";
type ZoneLayer = "control" | "defensive";

interface TacticalPitchProps {
  match: MatchAnalysis;
  teamFilter: TeamSide | "both";
  periodFilter: MatchPeriodFilter;
}

const PITCH_W = 1050;
const PITCH_H = 680;
const PAD = 30;
const INNER_W = PITCH_W - PAD * 2; // 990
const INNER_H = PITCH_H - PAD * 2; // 620

function toSvgX(normX: number): number {
  return PAD + (normX / 100) * INNER_W;
}

function toSvgY(normY: number): number {
  return PAD + (normY / 100) * INNER_H;
}

export function TacticalPitch({
  match,
  teamFilter,
  periodFilter,
}: TacticalPitchProps) {
  const [mode, setMode] = useState<PitchMode>("shots");
  const [networkTeam, setNetworkTeam] = useState<TeamSide>(
    teamFilter === "away" ? "away" : "home"
  );
  const [zoneLayer, setZoneLayer] = useState<ZoneLayer>("control");
  const [selectedShot, setSelectedShot] = useState<ShotEvent | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<PitchZoneMetric | null>(null);

  const activeNetworkTeam: TeamSide =
    teamFilter === "both" ? networkTeam : teamFilter;

  const filteredShots = match.shots.filter(
    (s) =>
      (teamFilter === "both" || s.team === teamFilter) &&
      filterByPeriod(s.minute, periodFilter)
  );

  const activeShot =
    selectedShot && filteredShots.some((s) => s.id === selectedShot.id)
      ? selectedShot
      : filteredShots[filteredShots.length - 1] ?? null;

  const networkPlayers = match.players.filter(
    (p) => p.team === activeNetworkTeam && p.starter
  );
  const networkLinks = match.passLinks.filter(
    (l) => l.team === activeNetworkTeam
  );

  const activePlayer: PlayerMatchStats | null =
    networkPlayers.find((p) => p.id === selectedPlayerId) ?? null;

  const getShotCoords = (shot: ShotEvent) => {
    // Home attacks Left -> Right (x stays 0..100).
    // Away attacks Right -> Left on full pitch (x mirrored 100 - x, y mirrored 100 - y).
    const normX = shot.team === "home" ? shot.x : 100 - shot.x;
    const normY = shot.team === "home" ? shot.y : 100 - shot.y;
    return { cx: toSvgX(normX), cy: toSvgY(normY) };
  };

  const getShotColor = (shot: ShotEvent) => {
    switch (shot.outcome) {
      case "goal":
        return "#10B981";
      case "saved":
        return "#38BDF8";
      case "blocked":
        return "#F59E0B";
      case "off_target":
      default:
        return "#94A3B8";
    }
  };

  const getZoneFill = (zone: PitchZoneMetric) => {
    if (zoneLayer === "control") {
      const diff = zone.homeControlPct - 50; // -50 to +50
      if (diff >= 0) {
        const alpha = Math.min(0.62, 0.14 + (diff / 25) * 0.45);
        return `rgba(16, 185, 129, ${alpha.toFixed(2)})`;
      }
      const alpha = Math.min(0.62, 0.14 + (Math.abs(diff) / 25) * 0.45);
      return `rgba(56, 189, 248, ${alpha.toFixed(2)})`;
    }
    const totalDef = zone.defensiveActionsHome + zone.defensiveActionsAway;
    const intensity = Math.min(0.68, 0.12 + (totalDef / 22) * 0.56);
    return `rgba(245, 158, 11, ${intensity.toFixed(2)})`;
  };

  return (
    <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5">
      {/* Header Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-white">
              2D Tactical Pitch Intelligence
            </h2>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
              105m × 68m
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-400">
            {mode === "shots" &&
              `${match.home.shortName} attacks → right · ${match.away.shortName} attacks ← left · Circle size = xG`}
            {mode === "pass_network" &&
              `${activeNetworkTeam === "home" ? match.home.name : match.away.name} (${activeNetworkTeam === "home" ? match.home.formation : match.away.formation}) average positions & passing links (attacking → right)`}
            {mode === "zones" &&
              `24-zone territorial breakdown · Click any pitch zone to inspect control & defensive actions`}
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1">
            <button
              type="button"
              onClick={() => setMode("shots")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === "shots"
                  ? "bg-emerald-500/20 text-emerald-300 shadow-sm ring-1 ring-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Crosshair className="h-3.5 w-3.5" />
              Shot Map
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("pass_network");
                setSelectedPlayerId(null);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === "pass_network"
                  ? "bg-emerald-500/20 text-emerald-300 shadow-sm ring-1 ring-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              Pass Network
            </button>
            <button
              type="button"
              onClick={() => setMode("zones")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                mode === "zones"
                  ? "bg-emerald-500/20 text-emerald-300 shadow-sm ring-1 ring-emerald-500/40"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Zone Control
            </button>
          </div>

          {mode === "pass_network" && teamFilter === "both" && (
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1">
              <button
                type="button"
                onClick={() => {
                  setNetworkTeam("home");
                  setSelectedPlayerId(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  networkTeam === "home"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {match.home.code}
              </button>
              <button
                type="button"
                onClick={() => {
                  setNetworkTeam("away");
                  setSelectedPlayerId(null);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  networkTeam === "away"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {match.away.code}
              </button>
            </div>
          )}

          {mode === "zones" && (
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1">
              <button
                type="button"
                onClick={() => setZoneLayer("control")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  zoneLayer === "control"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Territory %
              </button>
              <button
                type="button"
                onClick={() => setZoneLayer("defensive")}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  zoneLayer === "defensive"
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Def. Actions
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pitch SVG */}
      <div className="relative overflow-hidden rounded-xl border border-emerald-900/40 bg-[#081913]">
        <svg
          viewBox={`0 0 ${PITCH_W} ${PITCH_H}`}
          className="block h-auto w-full select-none"
          role="img"
          aria-label="Interactive tactical football pitch"
        >
          <defs>
            <pattern
              id="turf-stripes"
              width={INNER_W / 10}
              height={INNER_H}
              patternUnits="userSpaceOnUse"
              x={PAD}
              y={PAD}
            >
              <rect
                width={INNER_W / 20}
                height={INNER_H}
                fill="rgba(16, 185, 129, 0.04)"
              />
            </pattern>
            <filter id="goal-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="4" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Pitch base & mowing stripes */}
          <rect
            x={0}
            y={0}
            width={PITCH_W}
            height={PITCH_H}
            fill="#071612"
          />
          <rect
            x={PAD}
            y={PAD}
            width={INNER_W}
            height={INNER_H}
            fill="url(#turf-stripes)"
          />

          {/* Zone Control Overlay */}
          {mode === "zones" &&
            match.zones.map((zone) => {
              const cellW = INNER_W / 6;
              const cellH = INNER_H / 4;
              const zx = PAD + zone.col * cellW;
              const zy = PAD + zone.row * cellH;
              const isSelected = selectedZone?.id === zone.id;
              return (
                <g
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className="cursor-pointer"
                >
                  <rect
                    x={zx}
                    y={zy}
                    width={cellW}
                    height={cellH}
                    fill={getZoneFill(zone)}
                    stroke={
                      isSelected
                        ? "#F8FAFC"
                        : "rgba(255, 255, 255, 0.14)"
                    }
                    strokeWidth={isSelected ? 2.5 : 1}
                  />
                  <text
                    x={zx + cellW / 2}
                    y={zy + cellH / 2 - 4}
                    textAnchor="middle"
                    className="fill-white/90 font-mono text-[15px] font-bold"
                  >
                    {zoneLayer === "control"
                      ? `${zone.homeControlPct}%`
                      : `${zone.defensiveActionsHome + zone.defensiveActionsAway}`}
                  </text>
                  <text
                    x={zx + cellW / 2}
                    y={zy + cellH / 2 + 15}
                    textAnchor="middle"
                    className="fill-slate-300/75 text-[10px]"
                  >
                    {zoneLayer === "control"
                      ? zone.homeControlPct >= 50
                        ? match.home.code
                        : match.away.code
                      : `H:${zone.defensiveActionsHome} A:${zone.defensiveActionsAway}`}
                  </text>
                </g>
              );
            })}

          {/* Pitch Markings */}
          <g
            stroke="rgba(226, 232, 240, 0.34)"
            strokeWidth={1.8}
            fill="none"
            className="pointer-events-none"
          >
            {/* Outer Touchline */}
            <rect x={PAD} y={PAD} width={INNER_W} height={INNER_H} />
            {/* Halfway Line */}
            <line
              x1={PAD + INNER_W / 2}
              y1={PAD}
              x2={PAD + INNER_W / 2}
              y2={PAD + INNER_H}
            />
            {/* Center Circle & Spot */}
            <circle cx={PAD + INNER_W / 2} cy={PAD + INNER_H / 2} r={86} />
            <circle
              cx={PAD + INNER_W / 2}
              cy={PAD + INNER_H / 2}
              r={3}
              fill="rgba(226,232,240,0.6)"
            />
            {/* Left Penalty Area */}
            <rect
              x={PAD}
              y={PAD + (INNER_H - 368) / 2}
              width={156}
              height={368}
            />
            <rect
              x={PAD}
              y={PAD + (INNER_H - 168) / 2}
              width={52}
              height={168}
            />
            <circle
              cx={PAD + 104}
              cy={PAD + INNER_H / 2}
              r={2.5}
              fill="rgba(226,232,240,0.6)"
            />
            <path
              d={`M ${PAD + 156} ${PAD + INNER_H / 2 - 66} A 86 86 0 0 1 ${PAD + 156} ${PAD + INNER_H / 2 + 66}`}
            />
            {/* Left Goal */}
            <rect
              x={PAD - 14}
              y={PAD + (INNER_H - 72) / 2}
              width={14}
              height={72}
              stroke="rgba(226, 232, 240, 0.55)"
            />
            {/* Right Penalty Area */}
            <rect
              x={PAD + INNER_W - 156}
              y={PAD + (INNER_H - 368) / 2}
              width={156}
              height={368}
            />
            <rect
              x={PAD + INNER_W - 52}
              y={PAD + (INNER_H - 168) / 2}
              width={52}
              height={168}
            />
            <circle
              cx={PAD + INNER_W - 104}
              cy={PAD + INNER_H / 2}
              r={2.5}
              fill="rgba(226,232,240,0.6)"
            />
            <path
              d={`M ${PAD + INNER_W - 156} ${PAD + INNER_H / 2 - 66} A 86 86 0 0 0 ${PAD + INNER_W - 156} ${PAD + INNER_H / 2 + 66}`}
            />
            {/* Right Goal */}
            <rect
              x={PAD + INNER_W}
              y={PAD + (INNER_H - 72) / 2}
              width={14}
              height={72}
              stroke="rgba(226, 232, 240, 0.55)"
            />
          </g>

          {/* SHOT MAP LAYER */}
          {mode === "shots" &&
            filteredShots.map((shot) => {
              const { cx, cy } = getShotCoords(shot);
              const r = 7 + Math.sqrt(shot.xg) * 26;
              const color = getShotColor(shot);
              const isSelected = activeShot?.id === shot.id;

              return (
                <g
                  key={shot.id}
                  onClick={() => setSelectedShot(shot)}
                  onMouseEnter={() => setSelectedShot(shot)}
                  className="cursor-pointer transition-transform duration-150"
                >
                  {shot.outcome === "goal" && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r + 7}
                      fill="none"
                      stroke="#10B981"
                      strokeOpacity={0.45}
                      strokeWidth={2}
                      strokeDasharray="4 3"
                    />
                  )}
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={color}
                    fillOpacity={shot.outcome === "goal" ? 0.85 : 0.65}
                    stroke={isSelected ? "#FFFFFF" : "#070B12"}
                    strokeWidth={isSelected ? 3 : 1.5}
                    filter={shot.outcome === "goal" ? "url(#goal-glow)" : undefined}
                  />
                  {shot.outcome === "goal" && (
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      className="pointer-events-none fill-slate-950 font-mono text-[11px] font-bold"
                    >
                      G
                    </text>
                  )}
                </g>
              );
            })}

          {/* PASS NETWORK LAYER */}
          {mode === "pass_network" && (
            <g>
              {/* Direction indicator */}
              <g className="pointer-events-none opacity-60">
                <line
                  x1={PAD + 380}
                  y1={PAD + 20}
                  x2={PAD + 610}
                  y2={PAD + 20}
                  stroke="#94A3B8"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
                <polygon
                  points={`${PAD + 610},${PAD + 15} ${PAD + 622},${PAD + 20} ${PAD + 610},${PAD + 25}`}
                  fill="#94A3B8"
                />
                <text
                  x={PAD + 495}
                  y={PAD + 14}
                  textAnchor="middle"
                  className="fill-slate-400 text-[10px] font-medium uppercase tracking-widest"
                >
                  Attacking Direction
                </text>
              </g>

              {/* Pass Edges */}
              {networkLinks.map((link) => {
                const from = networkPlayers.find((p) => p.id === link.fromId);
                const to = networkPlayers.find((p) => p.id === link.toId);
                if (!from || !to) return null;
                const x1 = toSvgX(from.avgX);
                const y1 = toSvgY(from.avgY);
                const x2 = toSvgX(to.avgX);
                const y2 = toSvgY(to.avgY);
                const isConnectedToSelected =
                  !selectedPlayerId ||
                  link.fromId === selectedPlayerId ||
                  link.toId === selectedPlayerId;
                const strokeWidth = Math.max(1.8, (link.count / 22) * 8);
                const isHighProg = link.progressiveCount >= 5;

                return (
                  <g key={`${link.fromId}-${link.toId}`}>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isHighProg ? "#10B981" : "#38BDF8"}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                      strokeOpacity={isConnectedToSelected ? 0.68 : 0.12}
                    />
                    {isConnectedToSelected && selectedPlayerId && (
                      <text
                        x={(x1 + x2) / 2}
                        y={(y1 + y2) / 2 - 4}
                        textAnchor="middle"
                        className="pointer-events-none fill-white font-mono text-[11px] font-semibold"
                      >
                        {link.count}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Player Nodes */}
              {networkPlayers.map((player) => {
                const cx = toSvgX(player.avgX);
                const cy = toSvgY(player.avgY);
                const isSelected = selectedPlayerId === player.id;
                const teamInfo =
                  activeNetworkTeam === "home" ? match.home : match.away;
                const r = 15 + (player.passesCompleted / 90) * 9;

                return (
                  <g
                    key={player.id}
                    onClick={() =>
                      setSelectedPlayerId(
                        isSelected ? null : player.id
                      )
                    }
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={teamInfo.primaryColor}
                      fillOpacity={0.92}
                      stroke={isSelected ? "#FBBF24" : "#070B12"}
                      strokeWidth={isSelected ? 3.5 : 2}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      className="pointer-events-none font-mono text-[12px] font-bold"
                      fill={
                        teamInfo.primaryColor === "#F8FAFC"
                          ? "#0F172A"
                          : "#FFFFFF"
                      }
                    >
                      {player.number}
                    </text>
                    <text
                      x={cx}
                      y={cy + r + 14}
                      textAnchor="middle"
                      className="pointer-events-none fill-slate-100 text-[11px] font-semibold drop-shadow"
                    >
                      {player.shortName}
                    </text>
                  </g>
                );
              })}
            </g>
          )}
        </svg>
      </div>

      {/* Pitch Footer Legend & Contextual Inspector */}
      <div className="mt-3.5 grid gap-3 lg:grid-cols-12">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/80 bg-[#080D18] px-3.5 py-2.5 text-xs text-slate-300 lg:col-span-5">
          {mode === "shots" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-400/40" />
                Goal
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                Saved
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                Blocked
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                Off Target
              </span>
            </>
          )}
          {mode === "pass_network" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-5 rounded bg-emerald-500" />
                High Progressive Link (5+)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1 w-5 rounded bg-sky-400" />
                Standard Pass Volume
              </span>
            </>
          )}
          {mode === "zones" && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-emerald-500/70" />
                {match.home.shortName} Control
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-sky-400/70" />
                {match.away.shortName} Control
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded bg-amber-500/70" />
                Def. Intensity
              </span>
            </>
          )}
        </div>

        {/* Contextual Inspector */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/80 bg-[#080D18] px-3.5 py-2.5 text-xs lg:col-span-7">
          {mode === "shots" && activeShot ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono font-semibold text-emerald-300">
                  {activeShot.minute}&apos;
                </span>
                <span className="font-semibold text-white">
                  {activeShot.playerName}
                </span>
                <span className="text-slate-400">
                  ({activeShot.team === "home" ? match.home.code : match.away.code}) ·{" "}
                  {activeShot.situation} · {activeShot.bodyPart}
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono">
                <span className="text-slate-300">
                  xG: <strong className="text-white">{activeShot.xg.toFixed(2)}</strong>
                </span>
                <span className="text-slate-300">
                  xGOT: <strong className="text-sky-300">{activeShot.xgot.toFixed(2)}</strong>
                </span>
                <span className="text-slate-400">
                  {activeShot.distanceMeters}m
                </span>
              </div>
            </div>
          ) : mode === "pass_network" && activePlayer ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono font-semibold text-emerald-300">
                  #{activePlayer.number}
                </span>
                <span className="font-semibold text-white">{activePlayer.name}</span>
                <span className="text-slate-400">({activePlayer.role})</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-slate-300">
                <span>
                  Pass:{" "}
                  <strong className="text-white">
                    {activePlayer.passesCompleted}/{activePlayer.passesAttempted}
                  </strong>
                </span>
                <span>
                  Prog: <strong className="text-emerald-300">{activePlayer.progressivePasses}</strong>
                </span>
                <span>
                  KP: <strong className="text-sky-300">{activePlayer.keyPasses}</strong>
                </span>
              </div>
            </div>
          ) : mode === "zones" && selectedZone ? (
            <div className="flex w-full flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span className="font-semibold text-white">{selectedZone.label}</span>
              </div>
              <div className="flex items-center gap-3 font-mono text-slate-300">
                <span>
                  {match.home.code}:{" "}
                  <strong className="text-emerald-300">{selectedZone.homeControlPct}%</strong>
                </span>
                <span>
                  {match.away.code}:{" "}
                  <strong className="text-sky-300">{100 - selectedZone.homeControlPct}%</strong>
                </span>
                <span>
                  Prog Entries: <strong className="text-white">{selectedZone.progressiveEntries}</strong>
                </span>
              </div>
            </div>
          ) : (
            <span className="text-slate-400">
              {mode === "shots"
                ? "No shots recorded in this filter window."
                : mode === "pass_network"
                  ? "Click any player node on the pitch to isolate their passing triangles."
                  : "Click any pitch zone to inspect territorial dominance and defensive volume."}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
