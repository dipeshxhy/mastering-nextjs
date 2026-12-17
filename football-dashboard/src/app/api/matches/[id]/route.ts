import { getMatchAnalysis } from "@/lib/matches-service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const match = await getMatchAnalysis(id);

  if (!match) {
    return Response.json({ error: "Match not found" }, { status: 404 });
  }

  return Response.json({ match });
}
