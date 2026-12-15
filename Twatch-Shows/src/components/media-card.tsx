import Image from "next/image";
import { Star } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";
import { getTitle, getYear, imageUrl, type TmdbMovie } from "~/lib/tmdb";

export function MediaCard({ item }: { item: TmdbMovie }) {
  const title = getTitle(item);
  const year = getYear(item);
  const poster = imageUrl(item.poster_path, "w500");
  const rating = item.vote_average ? item.vote_average.toFixed(1) : "—";

  return (
    <Card className="group h-full overflow-hidden border-border/60 bg-card/80 py-0 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 18vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No image
          </div>
        )}
        <div className="absolute top-2 right-2 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-[11px] font-medium text-white backdrop-blur">
          <Star className="size-3 fill-yellow-400 text-yellow-400" />
          {rating}
        </div>
      </div>
      <CardContent className="space-y-1 p-3">
        <h3 className="line-clamp-1 text-sm font-medium text-foreground">{title}</h3>
        <p className="text-xs text-muted-foreground">{year || "—"}</p>
      </CardContent>
    </Card>
  );
}
