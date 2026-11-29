import { useState } from "react";

import { PORTRAITS } from "@/data/appearances";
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

// A character's face: the photo of the actor who plays them most (TMDB has
// none of characters themselves), in a circle ringed in their Earth's color;
// their initials when there's no photo or it fails. Decorative: their name
// is always beside it. The parent sets the size.
export function Portrait({ character, className }: { character: Character; className?: string }) {
  const path = PORTRAITS[character.id];
  const [failed, setFailed] = useState(false);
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
      {path && !failed && (
        <img
          src={`https://image.tmdb.org/t/p/w185${path}`}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
