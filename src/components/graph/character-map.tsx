import { useMemo, useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

import type { Character } from "@/data/characters";
import { EARTH_META } from "@/data/works";
import {
  CANVAS,
  CIRCLES,
  crossingPath,
  labelAnchor,
  placeCharacters,
  ICON,
  SPACING,
} from "@/lib/character-venn";
import { WORK_BY_ID } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { motionMs } from "@/lib/motion";
import { useWide, useWider } from "@/lib/use-wide";
import { cn } from "@/lib/utils";

import { Hint } from "./hint";
import { Portrait } from "./portrait";
import { ZoomFab } from "./zoom-fab";

interface Props {
  // The character whose card is open, if any.
  currentId: string | null;
  onPick: (id: string) => void;
  // The card is showing over the top (or beside, as a sidebar).
  cardShown: boolean;
}

const CIRCLE_BY_EARTH = new Map(CIRCLES.map((c) => [c.earth, c]));

// Who lives on which Earth: each Earth a circle in its color from the map,
// apart from the others, and each character an icon inside theirs. Those
// who crossed onto another Earth on screen sit on the side facing it; with
// their card open, an arrow leads there, saying in which work (see
// src/lib/character-venn.ts). It pans and zooms like the map. Another Earth's
// version of someone is a character of their own. Picking one opens their
// card, and rings them.
const MAX_ZOOM = 2.5;

export function CharacterMap({ currentId, onPick, cardShown }: Props) {
  const { t, earthLabel, titleOf } = useI18n();
  const wide = useWide();
  // The view controls line the top from `xl`.
  const wider = useWider();
  const placed = useMemo(() => placeCharacters(), []);
  const counts = useMemo(() => {
    const by = new Map<string, number>();
    for (const p of placed) by.set(p.character.earth, (by.get(p.character.earth) ?? 0) + 1);
    return by;
  }, [placed]);
  // The open card's crossings, each with its arrow, for the arrows and
  // their labels alike.
  const crossings = useMemo(
    () =>
      placed
        .filter((p) => p.character.id === currentId)
        .flatMap((p) =>
          p.crossings.map((crossing) => ({
            crossing,
            ...crossingPath(p, CIRCLE_BY_EARTH.get(crossing.to)!),
          })),
        ),
    [placed, currentId],
  );

  // Fit the whole diagram in what the card and the command bar leave.
  const room = {
    left: wide ? (cardShown ? 544 : 24) : 12,
    right: wide ? 96 : 12,
    // Below the card on narrow screens, the controls along the top on wide.
    top: !wide && cardShown ? 150 : wider ? 80 : 16,
    bottom: wide ? 24 : 96,
  };
  const width = window.innerWidth - room.left - room.right;
  const height = window.innerHeight - room.top - room.bottom;
  const scale = Math.min(width / CANVAS.width, height / CANVAS.height, 1);
  const x = room.left + (width - CANVAS.width * scale) / 2;
  const y = room.top + (height - CANVAS.height * scale) / 2;
  const minZoom = scale * 0.8;
  // It opens on the MCU's Earth, filling the height, close enough to read
  // its names; fitting shows the whole diagram.
  const home = CIRCLE_BY_EARTH.get("616")!;
  const openScale = Math.min(0.85, Math.max(scale, height / (home.r * 2.1)));
  const openX = room.left + width / 2 - home.x * openScale;
  const openY = room.top + height / 2 - home.y * openScale;
  // The scale shown, in whole percent: set only when that changes, so a
  // zoom doesn't redraw every icon on every frame.
  const [zoom, setZoom] = useState(openScale);

  return (
    <main aria-label={t.displayCharacters} className="h-dvh overflow-hidden hud-ground">
      <TransformWrapper
        // Refit when the card comes or goes.
        key={`${cardShown}-${wide}-${wider}`}
        initialScale={openScale}
        initialPositionX={openX}
        initialPositionY={openY}
        minScale={minZoom}
        maxScale={MAX_ZOOM}
        onTransform={(_ref, state) => setZoom(Math.round(state.scale * 100) / 100)}
        limitToBounds={false}
        doubleClick={{ step: 0.6, mode: "zoomIn" }}
        wheel={{ step: 0.08 }}
        pinch={{ step: 5 }}
      >
        {(utils) => (
          <>
            <TransformComponent
              wrapperStyle={{ width: "100vw", height: "100dvh" }}
              contentStyle={{ width: CANVAS.width, height: CANVAS.height }}
            >
              <div className="relative" style={{ width: CANVAS.width, height: CANVAS.height }}>
                {/* The circles: a wash of each Earth's color under an outline. */}
                {CIRCLES.map((c) => (
                  <div key={c.earth} aria-hidden>
                    <div
                      className={cn(
                        "absolute rounded-full opacity-[0.1]",
                        EARTH_META[c.earth].colorClass,
                      )}
                      style={{ left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2 }}
                    />
                    <div
                      className={cn(
                        "absolute rounded-full border-2",
                        // The TVA isn't an Earth: drawn dashed.
                        c.earth === "tva" && "border-dashed",
                        EARTH_META[c.earth].cardClass,
                      )}
                      style={{ left: c.x - c.r, top: c.y - c.r, width: c.r * 2, height: c.r * 2 }}
                    />
                  </div>
                ))}
                {/* Crossings: with a character's card open, a smooth arrow to each
                Earth they crossed to, saying in which work. */}
                <svg
                  aria-hidden
                  className="pointer-events-none absolute inset-0 overflow-visible text-marquee"
                  width={CANVAS.width}
                  height={CANVAS.height}
                >
                  <defs>
                    <marker
                      id="crossing-head"
                      viewBox="0 0 10 10"
                      refX="8"
                      refY="5"
                      markerWidth="7"
                      markerHeight="7"
                      orient="auto-start-reverse"
                    >
                      <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
                    </marker>
                  </defs>
                  {crossings.map(({ crossing, d }) => {
                    return (
                      <path
                        key={crossing.to}
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={3}
                        markerEnd="url(#crossing-head)"
                      />
                    );
                  })}
                </svg>
                {crossings.map(({ crossing, middle }) => {
                  return (
                    <div
                      key={crossing.to}
                      className="absolute z-20 -translate-1/2 rounded-full bg-marquee px-2.5 py-1 text-xs font-medium whitespace-nowrap text-background shadow-sm"
                      style={{ left: middle.x, top: middle.y }}
                    >
                      {t.crossedTo(
                        earthLabel(crossing.to),
                        titleOf(WORK_BY_ID.get(crossing.work)!),
                      )}
                    </div>
                  );
                })}
                {/* Each Earth's name, on its edge. */}
                {CIRCLES.map((c) => {
                  const at = labelAnchor(c);
                  const count = counts.get(c.earth) ?? 0;
                  return (
                    <div
                      key={c.earth}
                      className="absolute z-10 flex -translate-1/2 flex-col items-center rounded-full hud-glass px-3 py-1 text-center"
                      style={{ left: at.x, top: at.y }}
                    >
                      <span className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap">
                        <span className={`size-2 rounded-full ${EARTH_META[c.earth].colorClass}`} />
                        {earthLabel(c.earth)}
                        {count > 0 && (
                          <span className="font-normal text-muted-foreground tabular-nums">
                            {count}
                          </span>
                        )}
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
                    current={p.character.id === currentId}
                    onPick={onPick}
                  />
                ))}
              </div>
            </TransformComponent>
            {/* The map's zoom controls: fitting goes back to the whole
                diagram, as it opens. */}
            <ZoomFab
              zoom={zoom}
              minZoom={minZoom}
              maxZoom={MAX_ZOOM}
              onZoomIn={() => utils.zoomIn(0.25, motionMs(200))}
              onZoomOut={() => utils.zoomOut(0.25, motionMs(200))}
              onFit={() => utils.setTransform(x, y, scale, motionMs(200))}
            />
            {/* The first move, until a card's open. */}
            {!cardShown && <Hint>{t.charactersHint}</Hint>}
          </>
        )}
      </TransformWrapper>
    </main>
  );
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
  current,
  onPick,
}: {
  character: Character;
  x: number;
  y: number;
  // Its card is open.
  current: boolean;
  onPick: (id: string) => void;
}) {
  const { t, locale, earthLabel } = useI18n();
  const name = locale === "ja" ? character.nameJa : character.name;
  // Our world's one resident, Stan Lee: larger, ringed, with his sign-off.
  const real = character.earth === "1218";
  return (
    <button
      type="button"
      onClick={() => onPick(character.id)}
      aria-pressed={current}
      title={name}
      className="group absolute flex flex-col items-center gap-1 rounded-item focus-visible:outline-none"
      // The icon's centre on its point; its name hangs below.
      style={{
        left: x - SPACING / 2,
        top: y - (real ? ICON * 0.75 : ICON / 2),
        width: SPACING,
      }}
    >
      <span aria-hidden className="relative">
        <Portrait
          character={character}
          className={cn(
            "size-11 shadow-sm transition-transform group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-marquee",
            real &&
              "size-16 border-marquee shadow-lg shadow-marquee/30 ring-2 ring-marquee/40 ring-offset-2 ring-offset-canvas",
            current && "ring-3 ring-marquee",
          )}
        />
      </span>
      <span className="line-clamp-2 w-full text-center text-[0.6875rem]/tight [word-break:auto-phrase]">
        {/* Read out in full; shown by the name they go by. */}
        <span aria-hidden className={cn(real && "font-semibold")}>
          {shortName(name)}
        </span>
        <span className="sr-only">{`${name}, ${earthLabel(character.earth)}`}</span>
      </span>
      {real && (
        <span aria-hidden className="text-[0.625rem] font-semibold text-marquee italic">
          {t.excelsior}
        </span>
      )}
    </button>
  );
}
