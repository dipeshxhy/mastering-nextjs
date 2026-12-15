import { Hero } from "~/components/hero";
import { MediaSection } from "~/components/media-section";
import { PersonCard } from "~/components/person-card";
import {
  getMovieVideos,
  getPopularPeople,
  getTrendingMovies,
  getTrendingTv,
  getUpcomingMovies,
  type TmdbMovie,
  type TmdbVideo,
} from "~/lib/tmdb";

export const dynamic = "force-dynamic";

function pickTrailer(videos: TmdbVideo[]) {
  return (
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official) ??
    videos.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    videos.find((v) => v.site === "YouTube") ??
    null
  );
}

async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const [trendingMoviesRes, trendingTvRes, upcomingRes, peopleRes] = await Promise.all([
    safe(getTrendingMovies(), { page: 1, results: [] as TmdbMovie[], total_pages: 0, total_results: 0 }),
    safe(getTrendingTv(), { page: 1, results: [] as TmdbMovie[], total_pages: 0, total_results: 0 }),
    safe(getUpcomingMovies(), { page: 1, results: [] as TmdbMovie[], total_pages: 0, total_results: 0 }),
    safe(getPopularPeople(), { page: 1, results: [], total_pages: 0, total_results: 0 }),
  ]);

  const trendingMovies = trendingMoviesRes.results.slice(0, 12);
  const trendingTv = trendingTvRes.results.slice(0, 12);
  const upcoming = upcomingRes.results.slice(0, 12);
  const people = peopleRes.results.slice(0, 6);

  const featured = trendingMovies[0] ?? upcoming[0] ?? trendingTv[0] ?? null;
  let trailer: TmdbVideo | null = null;
  if (featured) {
    const videos = await safe(getMovieVideos(featured.id), { id: featured.id, results: [] });
    trailer = pickTrailer(videos.results);
  }

  const hasKey = Boolean(process.env.TMDB_READ_ACCESS_TOKEN ?? process.env.TMDB_API_KEY);
  const hasData = trendingMovies.length + trendingTv.length + upcoming.length > 0;

  return (
    <main className="mx-auto flex w-full max-w-[1600px] flex-col gap-10">
      {!hasKey && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Add <code className="rounded bg-black/20 px-1.5 py-0.5">TMDB_READ_ACCESS_TOKEN</code> (or{" "}
          <code className="rounded bg-black/20 px-1.5 py-0.5">TMDB_API_KEY</code>) to <code className="rounded bg-black/20 px-1.5 py-0.5">.env</code> to load live TMDB data.
        </div>
      )}

      {featured ? (
        <Hero item={featured} trailer={trailer} />
      ) : (
        <section className="rounded-3xl border border-border/60 bg-card p-10">
          <h1 className="text-3xl font-semibold tracking-tight">Discover movies & TV</h1>
          <p className="mt-2 max-w-xl text-muted-foreground">
            Your homepage is ready. Connect TMDB to see featured trailers, trending titles, and upcoming releases.
          </p>
        </section>
      )}

      {hasData ? (
        <>
          <MediaSection
            title="Trending movies"
            description="What everyone is watching this week."
            items={trendingMovies}
            href="/movies"
          />
          <MediaSection
            title="Trending TV shows"
            description="Popular series people are talking about."
            items={trendingTv}
            href="/tv-shows"
          />
          <MediaSection
            title="Upcoming movies"
            description="Soon to hit theaters."
            items={upcoming}
            href="/movies"
          />
          <section className="space-y-4">
            <div className="space-y-1">
              <h2 className="text-xl font-semibold tracking-tight md:text-2xl">Popular people</h2>
              <p className="text-sm text-muted-foreground">Actors and creators trending now.</p>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {people.map((person) => (
                <PersonCard key={person.id} person={person} />
              ))}
            </div>
          </section>
        </>
      ) : (
        hasKey && (
          <div className="rounded-2xl border border-border/60 bg-card px-4 py-6 text-sm text-muted-foreground">
            Could not load TMDB data. Check your API key/token and network access.
          </div>
        )
      )}
    </main>
  );
}
