import { Suspense } from "react";
import { notFound } from "next/navigation";
import { FootballWorkbench } from "@/components/FootballWorkbench";
import { MATCHES } from "@/data/matches";
import { getAllMatchSummaries, getMatchAnalysis } from "@/lib/matches-service";

export async function generateStaticParams() {
  return MATCHES.map((m) => ({ id: m.id }));
}

async function MatchContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [match, summaries] = await Promise.all([
    getMatchAnalysis(id),
    getAllMatchSummaries(),
  ]);

  if (!match) {
    notFound();
  }

  return <FootballWorkbench match={match} summaries={summaries} />;
}

export default function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#070B12] font-mono text-xs text-slate-400">
          Loading tactical telemetry...
        </div>
      }
    >
      <MatchContent params={params} />
    </Suspense>
  );
}
