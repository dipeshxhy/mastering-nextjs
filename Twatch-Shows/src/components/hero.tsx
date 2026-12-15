import Image from "next/image";
import Link from "next/link";
import { Play, Star, Calendar } from "lucide-react";
import { buttonVariants } from "~/components/ui/button";
import { getTitle, getYear, imageUrl, type TmdbMovie, type TmdbVideo } from "~/lib/tmdb";
import { cn } from "~/lib/utils";

export function Hero({
  item,
  trailer,
}: {
  item: TmdbMovie;
  trailer: TmdbVideo | null;
}) {
  const title = getTitle(item);
  const year = getYear(item);
  const backdrop = imageUrl(item.backdrop_path, "original");
  const poster = imageUrl(item.poster_path, "w500");

  return (
    <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-card">
      <div className="absolute inset-0">
        {backdrop ? (
          <Image
            src={backdrop}
            alt={title}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-muted" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
      </div>

      <div className="relative grid min-h-[420px] gap-8 p-6 md:grid-cols-[1.2fr_0.8fr] md:p-10 lg:min-h-[500px]">
        <div className="flex max-w-2xl flex-col justify-end gap-5">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 rounded-full bg-primary" />
            Featured trailer
          </div>
          <div className="space-y-3">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance md:text-5xl lg:text-6xl">
              {title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              {year && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4" />
                  {year}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Star className="size-4 fill-yellow-400 text-yellow-400" />
                {item.vote_average.toFixed(1)} / 10
              </span>
              <span className="rounded-full border border-border/70 px-2 py-0.5 text-xs">
                Movie
              </span>
            </div>
            <p className="max-w-xl text-sm leading-6 text-muted-foreground md:text-base">
              {item.overview || "No description available."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {trailer ? (
              <Link
                href={`https://www.youtube.com/watch?v=${trailer.key}`}
                target="_blank"
                rel="noreferrer"
                className={cn(buttonVariants({ size: "lg" }), "gap-2")}
              >
                <Play className="size-4 fill-current" />
                Watch trailer
              </Link>
            ) : (
              <span
                className={cn(buttonVariants({ size: "lg" }), "gap-2 pointer-events-none opacity-50")}
              >
                <Play className="size-4" />
                Trailer unavailable
              </span>
            )}
            <Link href="/movies" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Browse movies
            </Link>
          </div>
        </div>

        <div className="hidden items-end justify-end md:flex">
          {poster && (
            <div className="relative aspect-[2/3] w-56 overflow-hidden rounded-2xl border border-white/10 shadow-2xl lg:w-64">
              <Image
                src={poster}
                alt={`${title} poster`}
                fill
                sizes="256px"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
