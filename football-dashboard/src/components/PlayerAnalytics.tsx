"use client";

import { useState } from "react";
import { ArrowUpDown, Search, Star, UserCheck } from "lucide-react";
import { RadarChart } from "@/components/RadarChart";
import type { MatchAnalysis, PlayerMatchStats, TeamSide } from "@/types/football";

interface PlayerAnalyticsProps {
  match: MatchAnalysis;
  teamFilter: TeamSide | "both";
}

type SortField =
  | "rating"
  | "xg"
  | "xa"
  | "keyPasses"
  | "progressivePasses"
  | "progressiveCarries"
  | "pressures"
  | "tacklesAndInterceptions";

export function PlayerAnalytics({ match, teamFilter }: PlayerAnalyticsProps) {
  const [search, setSearch] = useState("");
  const [localTeam, setLocalTeam] = useState<TeamSide | "both">(teamFilter);
  const [sortField, setSortField] = useState<SortField>("rating");
  const [sortAsc, setSortAsc] = useState(false);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    match.players[0]?.id ?? ""
  );

  const effectiveTeam = teamFilter !== "both" ? teamFilter : localTeam;

  const filteredPlayers = match.players
    .filter((p) => {
      if (effectiveTeam !== "both" && p.team !== effectiveTeam) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const diff = a[sortField] - b[sortField];
      return sortAsc ? diff : -diff;
    });

  const spotlight: PlayerMatchStats | undefined =
    match.players.find((p) => p.id === selectedPlayerId) ??
    filteredPlayers[0] ??
    match.players[0];

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const renderSortHeader = (label: string, field: SortField) => (
    <button
      type="button"
      onClick={() => handleSort(field)}
      className={`inline-flex items-center gap-1 font-medium transition hover:text-white ${
        sortField === field ? "text-emerald-400" : "text-slate-400"
      }`}
    >
      <span>{label}</span>
      <ArrowUpDown className="h-3 w-3 opacity-70" />
    </button>
  );

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      {/* Player Table */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 xl:col-span-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Player Performance &amp; Progression Matrix
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Click any player row to inspect their tactical scouting radar
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player or role..."
                className="w-44 rounded-xl border border-slate-800 bg-[#070B14] py-1.5 pr-3 pl-8 text-xs text-slate-200 placeholder:text-slate-500 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>

            {teamFilter === "both" && (
              <div className="inline-flex rounded-xl border border-slate-800 bg-[#070B14] p-1 text-xs">
                {(["both", "home", "away"] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setLocalTeam(side)}
                    className={`rounded-lg px-2.5 py-1 font-medium transition ${
                      localTeam === side
                        ? "bg-slate-800 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {side === "both"
                      ? "All"
                      : side === "home"
                        ? match.home.code
                        : match.away.code}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Player</th>
                <th className="px-2 py-2.5">Pos</th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("Rtg", "rating")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("xG", "xg")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("xA", "xa")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("KP", "keyPasses")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("Prog P", "progressivePasses")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("Prog C", "progressiveCarries")}
                </th>
                <th className="px-2 py-2.5 text-right">
                  {renderSortHeader("Press", "pressures")}
                </th>
                <th className="py-2.5 pl-2 text-right">
                  {renderSortHeader("Tkl+Int", "tacklesAndInterceptions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredPlayers.map((player) => {
                const isSelected = spotlight?.id === player.id;
                const teamInfo =
                  player.team === "home" ? match.home : match.away;
                return (
                  <tr
                    key={player.id}
                    onClick={() => setSelectedPlayerId(player.id)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-emerald-500/10"
                        : "hover:bg-slate-800/35"
                    }`}
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-bold"
                          style={{
                            backgroundColor:
                              player.team === "home"
                                ? "rgba(16, 185, 129, 0.16)"
                                : "rgba(56, 189, 248, 0.16)",
                            color:
                              player.team === "home" ? "#6EE7B7" : "#7DD3FC",
                          }}
                        >
                          {player.number}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5 font-medium text-white">
                            <span>{player.shortName}</span>
                            {player.goals > 0 && (
                              <span className="rounded bg-emerald-500/20 px-1 py-0.2 font-mono text-[10px] text-emerald-300">
                                {player.goals}G
                              </span>
                            )}
                            {player.assists > 0 && (
                              <span className="rounded bg-sky-500/20 px-1 py-0.2 font-mono text-[10px] text-sky-300">
                                {player.assists}A
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {teamInfo.code} · {player.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 py-2.5 font-mono text-[11px] text-slate-400">
                      {player.position}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono">
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 font-semibold ${
                          player.rating >= 8.2
                            ? "bg-emerald-500/20 text-emerald-300"
                            : player.rating >= 7.5
                              ? "bg-sky-500/15 text-sky-300"
                              : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {player.rating.toFixed(1)}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-200">
                      {player.xg.toFixed(2)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-200">
                      {player.xa.toFixed(2)}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-300">
                      {player.keyPasses}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-emerald-300">
                      {player.progressivePasses}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-sky-300">
                      {player.progressiveCarries}
                    </td>
                    <td className="px-2 py-2.5 text-right font-mono tabular-nums text-slate-300">
                      {player.pressures}
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums text-slate-300">
                      {player.tacklesAndInterceptions}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Player Spotlight Panel */}
      {spotlight && (
        <aside className="flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 xl:col-span-4">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                    #{spotlight.number}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    {spotlight.team === "home"
                      ? match.home.name
                      : match.away.name}{" "}
                    · {spotlight.position}
                  </span>
                </div>
                <h3 className="mt-1.5 text-lg font-bold tracking-tight text-white">
                  {spotlight.name}
                </h3>
                <p className="text-xs text-emerald-400">{spotlight.role}</p>
              </div>

              <div className="flex flex-col items-end">
                <div className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-mono text-sm font-bold text-emerald-300">
                  <Star className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400" />
                  {spotlight.rating.toFixed(1)}
                </div>
                <span className="mt-1 font-mono text-[10px] text-slate-500">
                  {spotlight.minutes}&apos; played
                </span>
              </div>
            </div>

            <div className="my-4 flex justify-center rounded-xl border border-slate-800/80 bg-[#070B14] py-3">
              <RadarChart
                axes={[
                  { label: "Shooting", valueA: spotlight.radar.shooting },
                  { label: "Creativity", valueA: spotlight.radar.creativity },
                  { label: "Progression", valueA: spotlight.radar.progression },
                  { label: "Retention", valueA: spotlight.radar.ballRetention },
                  { label: "Pressing", valueA: spotlight.radar.pressing },
                  { label: "Dueling", valueA: spotlight.radar.dueling },
                ]}
                colorA={spotlight.team === "home" ? "#10B981" : "#38BDF8"}
                labelA={spotlight.shortName}
                size={225}
              />
            </div>

            {/* Detailed Player Breakdown Grid */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">Pass Accuracy</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {Math.round(
                    (spotlight.passesCompleted /
                      Math.max(1, spotlight.passesAttempted)) *
                      100
                  )}
                  %{" "}
                  <span className="text-[11px] font-normal text-slate-400">
                    ({spotlight.passesCompleted}/{spotlight.passesAttempted})
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">xG + xA Contrib.</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-emerald-300">
                  {(spotlight.xg + spotlight.xa).toFixed(2)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">Box Touches</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {spotlight.touchesInBox}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">Duels Won %</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sky-300">
                  {spotlight.duelsWonPct}%
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">Dribbles Won</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-white">
                  {spotlight.dribblesWon}
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-[#080D18] p-2.5">
                <div className="text-[11px] text-slate-400">Pressures</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-amber-300">
                  {spotlight.pressures}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-800/80 bg-[#070B14] px-3 py-2 text-[11px] text-slate-400">
            <UserCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>
              Average tactical zone: ({spotlight.avgX}m depth, {spotlight.avgY}% width)
            </span>
          </div>
        </aside>
      )}
    </div>
  );
}
