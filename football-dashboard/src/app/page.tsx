import { FootballWorkbench } from "@/components/FootballWorkbench";
import { getAllMatchSummaries, getMatchAnalysis } from "@/lib/matches-service";

export default async function HomePage() {
  const summaries = await getAllMatchSummaries();
  const defaultId = summaries[0]?.id ?? "ars-mci-2026";
  const match = await getMatchAnalysis(defaultId);

  if (!match) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#070B12] p-6 text-slate-300">
        No match analysis data available.
      </main>
    );
  }

  return <FootballWorkbench match={match} summaries={summaries} />;
}
