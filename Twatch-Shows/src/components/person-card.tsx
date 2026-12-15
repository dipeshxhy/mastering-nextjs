import Image from "next/image";
import { Card, CardContent } from "~/components/ui/card";
import { imageUrl, type TmdbPerson } from "~/lib/tmdb";

export function PersonCard({ person }: { person: TmdbPerson }) {
  const photo = imageUrl(person.profile_path, "w342");
  return (
    <Card className="h-full overflow-hidden border-border/60 bg-card/80 py-0 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-muted">
        {photo ? (
          <Image
            src={photo}
            alt={person.name}
            fill
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 18vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
            No photo
          </div>
        )}
      </div>
      <CardContent className="space-y-1 p-3">
        <h3 className="line-clamp-1 text-sm font-medium">{person.name}</h3>
        <p className="text-xs text-muted-foreground">
          {person.known_for_department ?? "Person"}
        </p>
      </CardContent>
    </Card>
  );
}
