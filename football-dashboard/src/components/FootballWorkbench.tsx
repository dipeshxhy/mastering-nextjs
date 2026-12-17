"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Compass,
  FileText,
  Layers,
  MapPin,
  Users,
} from "lucide-react";
import { AnalystNotebook } from "@/components/AnalystNotebook";
import { PlayerAnalytics } from "@/components/PlayerAnalytics";
import { TacticalBoard } from "@/components/TacticalBoard";
import { TacticalPitch } from "@/components/TacticalPitch";
import { TeamCrest } from "@/components/TeamCrest";
import { TeamMetricsComparison } from "@/components/TeamMetricsComparison";
import { XgTimeline } from "@/components/XgTimeline";
import {
  getPeriodLabel,
  summarizeShotsForFilter,
} from "@/lib/tactical-utils";
import type {
  MatchAnalysis,
  MatchPeriodFilter,
  MatchSummary,
  TeamSide,
} from "@/types/football";

type WorkbenchTab = "overview" | "players" | "whiteboard" | "notebook";

interface FootballWorkbenchProps {
  match: MatchAnalysis;
  summaries: MatchSummary[];
}

export function FootballWorkbench({ match, summaries }: FootballWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<WorkbenchTab>("overview");
  const [teamFilter, setTeamFilter] = useState<TeamSide | "both">("both");
  const [periodFilter, setPeriodFilter] = useState<MatchPeriodFilter>("full");

  const shotSummary = summarizeShotsForFilter(
    match.shots,
    teamFilter,
    periodFilter
  );

  const tabs: Array<{
    id: WorkbenchTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: "overview",
      label: "Pitch & xG Overview",
      icon: <BarChart3 className="h-3.5 w-3.5" />,
    },
    {
      id: "players",
      label: "Player Matrix & Radar",
      icon: <Users className="h-3.5 w-3.5" />,
    },
    {
      id: "whiteboard",
      label: "Formations & Whiteboard",
      icon: <Layers className="h-3.5 w-3.5" />,
    },
    {
      id: "notebook",
      label: "Events & Scout Notes",
      icon: <FileText className="h-3.5 w-3.5" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#070B12] text-slate-100">
      {/* Ambient tactical pitch glow */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.12),_transparent_70%)]" />

      {/* Top Navigation & Match Switcher */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#070B12]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-500/15 shadow-inner shadow-emerald-500/20">
                <Compass className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold tracking-tight text-white">
                    PitchIQ
                  </span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                    PRO ANALYTICS
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Tactical Match Intelligence Workstation
                </p>
              </div>
            </Link>
          </div>

          {/* Fixture Selector Pills */}
          <nav
            aria-label="Match selector"
            className="flex flex-wrap items-center gap-1.5"
          >
            {summaries.map((item) => {
              const isCurrent = item.id === match.id;
              return (
                <Link
                  key={item.id}
                  href={`/matches/${item.id}`}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition ${
                    isCurrent
                      ? "border-emerald-500/50 bg-emerald-500/15 text-white shadow-sm"
                      : "border-slate-800 bg-[#0C1322] text-slate-400 hover:border-slate-700 hover:text-slate-200"
                  }`}
                >
                  <span className="font-semibold">{item.home.code}</span>
                  <span className="rounded bg-slate-900/90 px-1.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                    {item.home.score}–{item.away.score}
                  </span>
                  <span className="font-semibold">{item.away.code}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
        {/* Match Hero Scoreboard Card */}
        <section className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0E1628] via-[#0B1220] to-[#090E1A] p-4 shadow-2xl shadow-black/50 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-semibold text-emerald-300">
                {match.competition}
              </span>
              <span>{match.matchday}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                {match.date}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-slate-500" />
                {match.venue}
              </span>
            </div>
            <div className="font-mono text-[11px] text-slate-400">
              Ref: {match.referee} · Att: {match.attendance}
            </div>
          </div>

          {/* Scoreboard Centerpiece */}
          <div className="grid items-center gap-4 md:grid-cols-12">
            {/* Home Team */}
            <div className="flex items-center justify-between gap-3 md:col-span-5 md:justify-end">
              <div className="text-left md:text-right">
                <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {match.home.name}
                </h1>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400 md:justify-end">
                  <span className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-emerald-300">
                    {match.home.formation}
                  </span>
                  <span>{match.home.manager}</span>
                </div>
              </div>
              <TeamCrest team={match.home} size="lg" />
            </div>

            {/* Score & Window xG */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-800/80 bg-[#070B14]/90 px-4 py-3 md:col-span-2">
              <div className="flex items-center gap-3 font-mono text-3xl font-extrabold tracking-tight text-white">
                <span>{match.home.score}</span>
                <span className="text-slate-600">:</span>
                <span>{match.away.score}</span>
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono text-xs">
                <span className="text-emerald-400">
                  {periodFilter === "full"
                    ? match.stats.home.xg.toFixed(2)
                    : shotSummary.homeXg.toFixed(2)}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-500">
                  xG
                </span>
                <span className="text-sky-400">
                  {periodFilter === "full"
                    ? match.stats.away.xg.toFixed(2)
                    : shotSummary.awayXg.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Away Team */}
            <div className="flex items-center gap-3 md:col-span-5">
              <TeamCrest team={match.away} size="lg" />
              <div>
                <h2 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                  {match.away.name}
                </h2>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                  <span className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-sky-300">
                    {match.away.formation}
                  </span>
                  <span>{match.away.manager}</span>
                </div>
              </div>
            </div>
          </div>

          {/* High-Density KPI Strip */}
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">Possession</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.possession}%
                </span>
                <span className="text-sky-300">
                  {match.stats.away.possession}%
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">Post-Shot xGOT</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.xgot.toFixed(2)}
                </span>
                <span className="text-sky-300">
                  {match.stats.away.xgot.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">Field Tilt</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.fieldTilt}%
                </span>
                <span className="text-sky-300">
                  {match.stats.away.fieldTilt}%
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">PPDA Intensity</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.ppda}
                </span>
                <span className="text-sky-300">{match.stats.away.ppda}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">Big Chances</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.bigChances}
                </span>
                <span className="text-sky-300">
                  {match.stats.away.bigChances}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/80 bg-[#070B14]/80 px-3 py-2.5">
              <div className="text-[11px] text-slate-400">High Turnovers</div>
              <div className="mt-1 flex items-baseline justify-between font-mono text-sm font-bold">
                <span className="text-emerald-300">
                  {match.stats.home.highTurnovers}
                </span>
                <span className="text-sky-300">
                  {match.stats.away.highTurnovers}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Sub-navigation Tabs + Global Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800/90 bg-[#0C1322]/90 p-2.5">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                      : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Global Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Period Filter */}
            <div className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-[#070B14] p-1 text-xs">
              <Activity className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
              {(
                [
                  { id: "full", label: "Full" },
                  { id: "first_half", label: "1H" },
                  { id: "second_half", label: "2H" },
                  { id: "final_15", label: "75'+" },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriodFilter(p.id)}
                  title={getPeriodLabel(p.id)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    periodFilter === p.id
                      ? "bg-slate-800 text-emerald-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Team Focus */}
            <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1 text-xs">
              {(["both", "home", "away"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => setTeamFilter(side)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    teamFilter === side
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {side === "both"
                    ? "Both"
                    : side === "home"
                      ? match.home.code
                      : match.away.code}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Active Tab Content */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid gap-5 xl:grid-cols-12">
              <div className="xl:col-span-7">
                <TacticalPitch
                  match={match}
                  teamFilter={teamFilter}
                  periodFilter={periodFilter}
                />
              </div>
              <div className="xl:col-span-5">
                <XgTimeline match={match} periodFilter={periodFilter} />
              </div>
            </div>
            <TeamMetricsComparison match={match} />
          </div>
        )}

        {activeTab === "players" && (
          <PlayerAnalytics match={match} teamFilter={teamFilter} />
        )}

        {activeTab === "whiteboard" && <TacticalBoard match={match} />}

        {activeTab === "notebook" && (
          <AnalystNotebook
            match={match}
            teamFilter={teamFilter}
            periodFilter={periodFilter}
          />
        )}
      </main>
    </div>
  );
}
