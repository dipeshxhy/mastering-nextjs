import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MediaCard } from "~/components/media-card";
import type { TmdbMovie } from "~/lib/tmdb";

export function MediaSection({
  title,
  description,
  items,
  href,
}: {
  title: string;
  description?: string;
  items: TmdbMovie[];
  href?: string;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground transition hover:text-foreground"
          >
            See all <ChevronRight className="size-4" />
          </Link>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {items.map((item) => (
          <MediaCard key={`${item.media_type ?? "media"}-${item.id}`} item={item} />
        ))}
      </div>
    </section>
  );
}
