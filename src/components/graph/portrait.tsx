import { useState } from "react";

import { PORTRAITS } from "@/data/appearances";
import { CHARACTER_IMAGES } from "@/data/character-images";
import type { Character } from "@/data/characters";
import { EARTH_META } from "@/data/works";
import { cn } from "@/lib/utils";

// Initials from their name, before any slash ("Tony Stark" → TS).
function initials(character: Character) {
  return character.name
    .split("/")[0]
    .split(/\s+/)
    .filter((word) => /^[A-Z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
}

// A character's face: their picture from the Marvel Database, else the
// photo of the actor who plays them most, in a circle ringed in their
// Earth's color; their initials when there's neither or both fail. Decorative: their name
// is always beside it. The parent sets the size.
export function Portrait({ character, className }: { character: Character; className?: string }) {
  // The character's own picture from the Marvel Database, else their
  // actor's photo from TMDB; the next when one fails.
  const sources = [
    CHARACTER_IMAGES[character.id]?.image,
    PORTRAITS[character.id] && `https://image.tmdb.org/t/p/w185${PORTRAITS[character.id]}`,
  ].filter((s): s is string => !!s);
  const [failed, setFailed] = useState(0);
  const source = sources[failed];
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 bg-card text-xs font-semibold text-foreground/80",
        EARTH_META[character.earth].cardClass,
        className,
      )}
    >
      {initials(character)}
      {source && (
        <img
          key={source}
          src={source}
          alt=""
          loading="lazy"
          decoding="async"
          // The wiki's are mostly posters: keep the face, near the top. Its
          // image host turns away requests that say nowhere they're from,
          // so the referrer stays.
          onError={() => setFailed((n) => n + 1)}
          className="absolute inset-0 size-full object-cover object-[50%_15%]"
        />
      )}
    </span>
  );
}
