import { useMemo } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

import type { Character } from "@/data/characters";
import { EARTH_META } from "@/data/works";
import { CANVAS, CIRCLES, placeCharacters, SLOT, type Circle } from "@/lib/character-venn";
import { versionsOf } from "@/lib/characters";
import { useI18n } from "@/lib/i18n";
import { useWide } from "@/lib/use-wide";
import { cn } from "@/lib/utils";

interface Props {
  // The character whose card is open, if any.
  currentId: string | null;
  onPick: (id: string) => void;
  // The card is showing over the top (or beside, as a sidebar).
  cardShown: boolean;
}

// The middle of the MCU's circle: Earth labels sit on the far side of their
// circle from it (from each other, for a pair apart from it).
const MCU = CIRCLES.find((c) => c.earth === "616")!;

function labelAnchor(circle: Circle) {
  const partner =
    circle.earth === "616"
      ? null
      : (CIRCLES.find(
          (c) =>
            c !== circle &&
            c.earth !== "616" &&
            Math.hypot(c.x - circle.x, c.y - circle.y) < c.r + circle.r,
        ) ?? MCU);
  // The MCU's own label goes under it.
  const from = partner ?? { x: circle.x, y: circle.y - 1 };
  const dx = circle.x - from.x;
  const dy = circle.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: circle.x + (dx / length) * circle.r, y: circle.y + (dy / length) * circle.r };
}

// Who lives on which Earth, as a Venn diagram: each Earth a circle in its
// color from the map, and each character an icon inside theirs; those who
// crossed into another Earth's story sit where the two overlap (see
// src/lib/character-venn.ts). It pans and zooms like the map. Someone with
// versions on other Earths says how many; with a character's card open, its
// other versions are ringed too. Picking one opens their card.
export function CharacterMap({ currentId, onPick, cardShown }: Props) {
  const { t, earthLabel } = useI18n();
  const wide = useWide();
  const placed = useMemo(() => placeCharacters(), []);
  const versions = new Set(currentId ? versionsOf(currentId).map((c) => c.id) : []);

  // Fit the whole diagram in what the card and the command bar leave.
  const room = {
    left: wide ? (cardShown ? 544 : 24) : 12,
    right: wide ? 96 : 12,
    top: !wide && cardShown ? 150 : 16,
    bottom: wide ? 24 : 96,
  };
  const width = window.innerWidth - room.left - room.right;
  const height = window.innerHeight - room.top - room.bottom;
  const scale = Math.min(width / CANVAS.width, height / CANVAS.height, 1);
  const x = room.left + (width - CANVAS.width * scale) / 2;
  const y = room.top + (height - CANVAS.height * scale) / 2;

  return (
    <main aria-label={t.displayCharacters} className="h-dvh overflow-hidden bg-canvas">
      <TransformWrapper
        // Refit when the card comes or goes.
        key={`${cardShown}-${wide}`}
        initialScale={scale}
        initialPositionX={x}
        initialPositionY={y}
        minScale={scale * 0.8}
        maxScale={2.5}
        limitToBounds={false}
        doubleClick={{ step: 0.6, mode: "zoomIn" }}
        wheel={{ step: 0.08 }}
        pinch={{ step: 5 }}
      >
        <TransformComponent
          wrapperStyle={{ width: "100vw", height: "100dvh" }}
          contentStyle={{ width: CANVAS.width, height: CANVAS.height }}
        >
          <div className="relative" style={{ width: CANVAS.width, height: CANVAS.height }}>
            {/* The circles: a wash of each Earth's color, deeper where two
                overlap, under an outline. */}
            {CIRCLES.map((c) => (
              <div key={c.earth} aria-hidden>
                <div
                  className={cn(
                    "absolute rounded-full opacity-[0.07] dark:opacity-[0.1]",
                    EARTH_META[c.earth].colorClass,
                  )}
                  style={{ left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2 }}
                />
                <div
                  className={cn("absolute rounded-full border-2", EARTH_META[c.earth].cardClass)}
                  style={{ left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2 }}
                />
              </div>
            ))}
            {/* Each Earth's name, on its edge, away from the middle. */}
            {CIRCLES.map((c) => {
              const at = labelAnchor(c);
              const count = placed.filter((p) => p.character.earth === c.earth).length;
              return (
                <div
                  key={c.earth}
                  className="absolute z-10 flex -translate-1/2 flex-col items-center rounded-full border border-tint/10 bg-card px-3 py-1 text-center shadow-sm"
                  style={{ left: at.x, top: at.y }}
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                    <span className={`size-2 rounded-full ${EARTH_META[c.earth].colorClass}`} />
                    {earthLabel(c.earth)}
                    <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
                  </span>
                  <span className="text-[0.6875rem] whitespace-nowrap text-muted-foreground">
                    {t.earthHome[c.earth]}
                  </span>
                </div>
              );
            })}
            {placed.map((p) => (
              <Icon
                key={p.character.id}
                character={p.character}
                x={p.x}
                y={p.y}
                state={
                  p.character.id === currentId
                    ? "current"
                    : versions.has(p.character.id)
                      ? "version"
                      : null
                }
                onPick={onPick}
              />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>
    </main>
  );
}

// Initials from the name the credits give first ("Tony Stark" → TS).
function initials(character: Character) {
  return character.credits[0]
    .split(/\s+/)
    .filter((word) => /^[A-Z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join("");
}

// The name a character goes by, short enough for an icon: the last of the
// names joined with a slash ("Iron Man" for "Tony Stark / Iron Man").
function shortName(name: string) {
  return name.split(/\s*[/／]\s*/).at(-1)!;
}

function Icon({
  character,
  x,
  y,
  state,
  onPick,
}: {
  character: Character;
  x: number;
  y: number;
  // Its card is open, or it's another version of the one whose card is.
  state: "current" | "version" | null;
  onPick: (id: string) => void;
}) {
  const { t, locale, earthLabel } = useI18n();
  const name = locale === "ja" ? character.nameJa : character.name;
  const others = new Set(versionsOf(character.id).map((c) => c.earth)).size;
  return (
    <button
      type="button"
      onClick={() => onPick(character.id)}
      aria-pressed={state === "current"}
      title={name}
      className="group absolute flex flex-col items-center gap-1 rounded-item focus-visible:outline-none"
      style={{ left: x - SLOT.width / 2, top: y - 22, width: SLOT.width }}
    >
      <span
        aria-hidden
        className={cn(
          "relative flex size-10 items-center justify-center rounded-full border-2 bg-card text-xs font-semibold text-foreground/80 shadow-sm transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-marquee",
          EARTH_META[character.earth].cardClass,
          state === "current" && "ring-3 ring-marquee",
          state === "version" && "ring-2 ring-marquee/70 ring-offset-2 ring-offset-canvas",
        )}
      >
        {initials(character)}
        {others > 0 && (
          <span className="absolute -top-1 -right-2 rounded-full border border-tint/15 bg-card px-1 text-[0.625rem]/3.5 font-medium text-muted-foreground tabular-nums">
            +{others}
          </span>
        )}
      </span>
      <span className="line-clamp-2 w-full text-center text-[0.6875rem]/tight [word-break:auto-phrase]">
        {/* Read out in full; shown by the name they go by. */}
        <span aria-hidden>{shortName(name)}</span>
        <span className="sr-only">
          {`${name}, ${earthLabel(character.earth)}`}
          {others > 0 && ` ${t.otherEarths(others)}`}
        </span>
      </span>
    </button>
  );
}
