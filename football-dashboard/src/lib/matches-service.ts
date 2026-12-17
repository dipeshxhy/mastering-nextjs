import { cacheLife } from "next/cache";
import {
  getMatchByIdFromStore,
  getMatchSummariesFromStore,
  MATCHES,
} from "@/data/matches";
import type { MatchAnalysis, MatchSummary } from "@/types/football";

export async function getAllMatchSummaries(): Promise<MatchSummary[]> {
  "use cache";
  cacheLife("hours");
  return getMatchSummariesFromStore();
}

export async function getMatchAnalysis(
  id: string
): Promise<MatchAnalysis | null> {
  "use cache";
  cacheLife("hours");
  return getMatchByIdFromStore(id) ?? null;
}

export async function getAllMatchesFull(): Promise<MatchAnalysis[]> {
  "use cache";
  cacheLife("hours");
  return MATCHES;
}
