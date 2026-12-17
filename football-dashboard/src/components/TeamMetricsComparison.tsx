"use client";

import { Brain, Flame, Shield, Zap } from "lucide-react";
import { RadarChart } from "@/components/RadarChart";
import type { MatchAnalysis, TacticalInsight } from "@/types/football";

interface TeamMetricsComparisonProps {
  match: MatchAnalysis;
}

interface StatRow {
  label: string;
  homeVal: number;
  awayVal: number;
  format?: (v: number) => string;
  lowerIsBetter?: boolean;
}

export function TeamMetricsComparison({ match }: TeamMetricsComparisonProps) {
  const { home, away } = match.stats;

  const rows: StatRow[] = [
    {
      label: "Possession",
      homeVal: home.possession,
      awayVal: away.possession,
      format: (v) => `${v}%`,
    },
    {
      label: "Expected Goals (xG)",
      homeVal: home.xg,
      awayVal: away.xg,
      format: (v) => v.toFixed(2),
    },
    {
      label: "Post-Shot xG (xGOT)",
      homeVal: home.xgot,
      awayVal: away.xgot,
      format: (v) => v.toFixed(2),
    },
    {
      label: "Field Tilt (Final 3rd Share)",
      homeVal: home.fieldTilt,
      awayVal: away.fieldTilt,
      format: (v) => `${v}%`,
    },
    {
      label: "PPDA (Lower = More Intense)",
      homeVal: home.ppda,
      awayVal: away.ppda,
      format: (v) => v.toFixed(1),
      lowerIsBetter: true,
    },
    {
      label: "Progressive Passes",
      homeVal: home.progressivePasses,
      awayVal: away.progressivePasses,
    },
    {
      label: "Touches in Opp. Box",
      homeVal: home.boxTouches,
      awayVal: away.boxTouches,
    },
    {
      label: "High Turnovers",
      homeVal: home.highTurnovers,
      awayVal: away.highTurnovers,
    },
  ];

  const radarAxes = [
    {
      label: "Threat",
      valueA: home.radar.attackingThreat,
      valueB: away.radar.attackingThreat,
    },
    {
      label: "Build-up",
      valueA: home.radar.buildUpControl,
      valueB: away.radar.buildUpControl,
    },
    {
      label: "Pressing",
      valueA: home.radar.pressingIntensity,
      valueB: away.radar.pressingIntensity,
    },
    {
      label: "Directness",
      valueA: home.radar.directness,
      valueB: away.radar.directness,
    },
    {
      label: "Efficiency",
      valueA: home.radar.boxEfficiency,
      valueB: away.radar.boxEfficiency,
    },
    {
      label: "Solidity",
      valueA: home.radar.defensiveSolidity,
      valueB: away.radar.defensiveSolidity,
    },
  ];

  const getInsightIcon = (cat: TacticalInsight["category"]) => {
    switch (cat) {
      case "Pressing":
        return <Flame className="h-4 w-4 text-amber-400" />;
      case "Transition":
        return <Zap className="h-4 w-4 text-sky-400" />;
      case "Threat":
        return <Brain className="h-4 w-4 text-emerald-400" />;
      case "Build-up":
      default:
        return <Shield className="h-4 w-4 text-violet-400" />;
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Mirrored Comparison Bars */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold tracking-tight text-white">
              Match Statistical DNA
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Volume, territorial tilt, and pressing intensity comparison
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="text-emerald-400">{match.home.code}</span>
            <span className="text-slate-600">vs</span>
            <span className="text-sky-400">{match.away.code}</span>
          </div>
        </div>

        <div className="space-y-3.5">
          {rows.map((row) => {
            const total = row.homeVal + row.awayVal || 1;
            const homePct = (row.homeVal / total) * 100;
            const awayPct = (row.awayVal / total) * 100;
            const homeLeads = row.lowerIsBetter
              ? row.homeVal < row.awayVal
              : row.homeVal > row.awayVal;
            const awayLeads = row.lowerIsBetter
              ? row.awayVal < row.homeVal
              : row.awayVal > row.homeVal;

            return (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      homeLeads ? "text-emerald-300" : "text-slate-300"
                    }`}
                  >
                    {row.format ? row.format(row.homeVal) : row.homeVal}
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    {row.label}
                  </span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      awayLeads ? "text-sky-300" : "text-slate-300"
                    }`}
                  >
                    {row.format ? row.format(row.awayVal) : row.awayVal}
                  </span>
                </div>
                <div className="flex h-2 overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-l-full bg-emerald-500 transition-all duration-500"
                    style={{
                      width: `${homePct}%`,
                      opacity: homeLeads ? 0.95 : 0.45,
                    }}
                  />
                  <div className="w-0.5 bg-[#0C1322]" />
                  <div
                    className="h-full rounded-r-full bg-sky-400 transition-all duration-500"
                    style={{
                      width: `${awayPct}%`,
                      opacity: awayLeads ? 0.95 : 0.45,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team Radar + Tactical Takeaways */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/90 bg-[#0C1322]/95 p-4 shadow-2xl shadow-black/40 sm:p-5 lg:col-span-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-white">
            Tactical Profile Radar
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            0–100 percentile index across six tactical pillars
          </p>
        </div>

        <div className="flex justify-center py-1">
          <RadarChart
            axes={radarAxes}
            colorA="#10B981"
            colorB="#38BDF8"
            labelA={match.home.shortName}
            labelB={match.away.shortName}
            size={235}
          />
        </div>

        <div className="space-y-2.5">
          {match.insights.map((insight) => (
            <div
              key={insight.id}
              className="rounded-xl border border-slate-800/80 bg-[#080D18] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                  {getInsightIcon(insight.category)}
                  <span>{insight.headline}</span>
                </div>
                <span className="shrink-0 rounded-md bg-slate-800/90 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                  {insight.metricValue}
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                {insight.summary}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
