import "server-only";

const TMDB_BASE = "https://api.themoviedb.org/3";
export const TMDB_IMAGE = "https://image.tmdb.org/t/p";

export type MediaType = "movie" | "tv" | "person";

export type TmdbMovie = {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
  media_type?: MediaType;
  genre_ids?: number[];
};

export type TmdbPerson = {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department?: string;
  media_type?: MediaType;
};

export type TmdbListResponse<T> = {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
};

export type TmdbVideo = {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
};

type TmdbVideoResponse = {
  id: number;
  results: TmdbVideo[];
};

function getAuthHeaders(): Record<string, string> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  if (token) {
    return { Authorization: `Bearer ${token}`, accept: "application/json" };
  }
  return { accept: "application/json" };
}

function withApiKey(path: string) {
  const url = new URL(`${TMDB_BASE}${path}`);
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const key = process.env.TMDB_API_KEY;
  if (!token && key) {
    url.searchParams.set("api_key", key);
  }
  return url.toString();
}

async function tmdbFetch<T>(path: string, revalidate = 3600): Promise<T> {
  const res = await fetch(withApiKey(path), {
    headers: getAuthHeaders(),
    next: { revalidate },
  });
  if (!res.ok) {
    throw new Error(`TMDB request failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export async function getTrendingMovies() {
  return tmdbFetch<TmdbListResponse<TmdbMovie>>("/trending/movie/week");
}

export async function getTrendingTv() {
  return tmdbFetch<TmdbListResponse<TmdbMovie>>("/trending/tv/week");
}

export async function getUpcomingMovies() {
  return tmdbFetch<TmdbListResponse<TmdbMovie>>("/movie/upcoming?region=US");
}

export async function getPopularPeople() {
  return tmdbFetch<TmdbListResponse<TmdbPerson>>("/person/popular");
}

export async function getMovieVideos(id: number) {
  return tmdbFetch<TmdbVideoResponse>(`/movie/${id}/videos`);
}

export function imageUrl(path: string | null, size: "w342" | "w500" | "w780" | "original" = "w500") {
  if (!path) return null;
  return `${TMDB_IMAGE}/${size}${path}`;
}

export function getTitle(item: TmdbMovie) {
  return item.title ?? item.name ?? "Untitled";
}

export function getYear(item: TmdbMovie) {
  const date = item.release_date ?? item.first_air_date;
  return date ? date.slice(0, 4) : "";
}
