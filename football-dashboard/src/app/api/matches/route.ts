import { getAllMatchSummaries } from "@/lib/matches-service";

export async function GET() {
  const summaries = await getAllMatchSummaries();
  return Response.json({ matches: summaries });
}
