import type {
  MatchAnalysis,
  MatchPeriodFilter,
  ShotEvent,
  TeamSide,
} from "@/types/football";

export function filterByPeriod(
  minute: number,
  period: MatchPeriodFilter
): boolean {
  switch (period) {
    case "first_half":
      return minute <= 45;
    case "second_half":
      return minute > 45;
    case "final_15":
      return minute >= 75;
    case "full":
    default:
      return true;
  }
}

export function getPeriodLabel(period: MatchPeriodFilter): string {
  switch (period) {
    case "first_half":
      return "1st Half (0'–45')";
    case "second_half":
      return "2nd Half (46'–90+')";
    case "final_15":
      return "Final 15' (75'–90+')";
    case "full":
    default:
      return "Full Match (0'–90+')";
  }
}

export function summarizeShotsForFilter(
  shots: ShotEvent[],
  teamFilter: TeamSide | "both",
  period: MatchPeriodFilter
) {
  const filtered = shots.filter(
    (s) =>
      (teamFilter === "both" || s.team === teamFilter) &&
      filterByPeriod(s.minute, period)
  );
  const homeShots = filtered.filter((s) => s.team === "home");
  const awayShots = filtered.filter((s) => s.team === "away");
  const sumXg = (list: ShotEvent[]) =>
    list.reduce((acc, item) => acc + item.xg, 0);

  return {
    filtered,
    homeXg: Number(sumXg(homeShots).toFixed(2)),
    awayXg: Number(sumXg(awayShots).toFixed(2)),
    homeCount: homeShots.length,
    awayCount: awayShots.length,
  };
}

export function buildMatchMarkdownBrief(match: MatchAnalysis): string {
  const lines: string[] = [
    `# Tactical Match Report: ${match.home.name} ${match.home.score}–${match.away.score} ${match.away.name}`,
    `**Competition:** ${match.competition} (${match.matchday})  `,
    `**Date:** ${match.date} · **Venue:** ${match.venue}`,
    "",
    "## Team Tactical Comparison",
    `| Metric | ${match.home.shortName} (${match.home.formation}) | ${match.away.shortName} (${match.away.formation}) |`,
    "| --- | ---: | ---: |",
    `| Possession | ${match.stats.home.possession}% | ${match.stats.away.possession}% |`,
    `| Expected Goals (xG) | ${match.stats.home.xg.toFixed(2)} | ${match.stats.away.xg.toFixed(2)} |`,
    `| Post-Shot xG (xGOT) | ${match.stats.home.xgot.toFixed(2)} | ${match.stats.away.xgot.toFixed(2)} |`,
    `| Shots (On Target) | ${match.stats.home.shots} (${match.stats.home.shotsOnTarget}) | ${match.stats.away.shots} (${match.stats.away.shotsOnTarget}) |`,
    `| Big Chances | ${match.stats.home.bigChances} | ${match.stats.away.bigChances} |`,
    `| Field Tilt | ${match.stats.home.fieldTilt}% | ${match.stats.away.fieldTilt}% |`,
    `| PPDA | ${match.stats.home.ppda} | ${match.stats.away.ppda} |`,
    `| Progressive Passes | ${match.stats.home.progressivePasses} | ${match.stats.away.progressivePasses} |`,
    `| High Turnovers | ${match.stats.home.highTurnovers} | ${match.stats.away.highTurnovers} |`,
    "",
    "## Key Tactical Takeaways",
    ...match.insights.map(
      (i) => `- **[${i.category}] ${i.headline}** (${i.metricLabel}: ${i.metricValue}) — ${i.summary}`
    ),
    "",
    "## Key Match Events",
    ...match.events.map(
      (e) =>
        `- **${e.minute}'** ${e.title}${e.xg ? ` (${e.xg.toFixed(2)} xG)` : ""} — ${e.detail}`
    ),
  ];

  return lines.join("\n");
}
