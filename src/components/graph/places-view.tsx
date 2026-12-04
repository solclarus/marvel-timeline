import { ChevronLeft, Earth, Film, MapPin, Orbit, X } from "lucide-react";
import { useMemo, useState } from "react";

import { EARTH, PLACES, placeLabel, SPACE, spaceOf, SPOTS } from "@/data/locations";
import { WORK_BY_ID } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { useWide, useWider } from "@/lib/use-wide";
import { cn } from "@/lib/utils";

import { ICON_BUTTON } from "./card-buttons";
import { Segmented } from "./filter-controls";
import { Globe, middleOf, type GlobeView } from "./globe";
import { Hint } from "./hint";
import { Poster } from "./poster";
import { SpaceMap } from "./space-map";
import { WorkRow } from "./work-row";

interface Props {
  // The work whose card is open, if any.
  selectedId: string | null;
  onSelect: (id: string) => void;
  // The card is showing over the top (or beside, as a sidebar).
  cardShown: boolean;
}

// Facing the places' middle, from a little below it: their middle lies far
// north, and straight at it the globe reads as seen from above.
const MIDDLE = middleOf(SPOTS);
const HOME: GlobeView = { lat: MIDDLE.lat - 20, lon: MIDDLE.lon };

// Beside the globe on a computer: every place, the busiest first; every
// world in space, likewise; and every work with a place, in release order.
const BY_WORKS = <T extends { works: string[] }>(list: T[]) =>
  [...list].sort((a, b) => b.works.length - a.works.length);
const EARTH_INDEX = BY_WORKS(SPOTS);
const SPACE_INDEX = BY_WORKS(SPACE.filter((s) => s.key !== EARTH));
const PLACED_WORKS = [...new Set([...Object.keys(PLACES), ...SPACE.flatMap((s) => s.works)])]
  .flatMap((id) => WORK_BY_ID.get(id) ?? [])
  .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate));

// Each side list's width: narrower between the sidebar and the top bar.
const SIDE = { lg: 240, xl: 288 };

// Where the works' stories take place, on one globe: a pin for every
// place, the same place in several works one pin; or, a scale up, the
// worlds in space, Earth among them. With a work's card open,
// its places stand out, named, and the globe turns to them. Picking a pin
// lists the works set there; picking one opens its card. Each turns the
// globe to bring it to the middle; dragging turns it too.
export function PlacesView({ selectedId, onSelect, cardShown }: Props) {
  const { t, titleOf, locale } = useI18n();
  const wide = useWide();
  const wider = useWider();
  const [picked, setPicked] = useState<string | null>(null);
  // Which scale: Earth's places on the globe, or the worlds in space. A
  // work set mostly off Earth opens on space, one mostly on it on the globe;
  // picking Earth in space, or switching, changes it.
  const mostlyOff = !!selectedId && spaceOf(selectedId).length > (PLACES[selectedId]?.length ?? 0);
  const [scale, setScale] = useState<"earth" | "space">(mostlyOff ? "space" : "earth");
  const [lastSelected, setLastSelected] = useState(selectedId);
  if (selectedId !== lastSelected) {
    setLastSelected(selectedId);
    if (selectedId) setScale(mostlyOff ? "space" : "earth");
  }
  // A picked place on Earth, or a world off it.
  const spot = SPOTS.find((s) => s.key === picked) ?? null;
  const world = SPACE.find((s) => s.key === picked && s.key !== EARTH) ?? null;
  const shown = spot ?? world;

  // The selected work's places, if it has any.
  const own = selectedId ? PLACES[selectedId] : undefined;
  const ownKeys = useMemo(
    () =>
      new Set([
        ...(own?.map((p) => `${p.lat},${p.lon},${p.name}`) ?? []),
        ...(selectedId ? spaceOf(selectedId).map((w) => w.key) : []),
        ...(own ? [EARTH] : []),
      ]),
    [own, selectedId],
  );

  // Where to face: a picked pin, else the selected work's places, else all.
  const target = useMemo<GlobeView>(() => {
    if (spot) return { lat: spot.lat, lon: spot.lon };
    if (own) return middleOf(own);
    return HOME;
  }, [spot, own]);

  // The globe as large as the room left by the card and the controls.
  // On a computer the lists stand either side (the card takes the left
  // when it's open).
  const side = wider ? SIDE.xl : SIDE.lg;
  const room = {
    left: wide ? (cardShown ? 544 : 24 + side + 24) : 16,
    right: wide ? (wider ? 24 : 96) + side + 24 : 16,
    top: !wide && cardShown ? 160 : wider ? 88 : 24,
    bottom: wide ? 24 : 96,
  };
  const size = Math.max(
    200,
    Math.min(
      window.innerWidth - room.left - room.right,
      window.innerHeight - room.top - room.bottom,
    ),
  );

  const marked = (key: string) => ({
    emphasis: ownKeys.has(key) || key === picked,
    dim: ownKeys.size > 0 && !ownKeys.has(key) && key !== picked,
  });
  const pins = [
    ...SPOTS.map((s) => ({
      key: s.key,
      lat: s.lat,
      lon: s.lon,
      label: placeLabel(s, locale === "ja"),
      fictional: s.fictional,
      ...marked(s.key),
    })),
  ];

  return (
    <main aria-label={t.displayPlaces} className="relative h-dvh overflow-hidden hud-ground">
      <div
        className="absolute flex items-center justify-center"
        style={{
          left: room.left,
          right: room.right,
          top: room.top,
          bottom: room.bottom,
        }}
      >
        {scale === "earth" ? (
          <Globe
            pins={pins}
            target={target}
            size={size}
            still={!!selectedId || picked !== null}
            onPin={(key) => setPicked((current) => (current === key ? null : key))}
          />
        ) : (
          <SpaceMap
            size={size}
            marked={ownKeys}
            picked={picked}
            onPick={(key) => {
              // Earth: down to its places on the globe.
              if (key === EARTH) {
                setPicked(null);
                setScale("earth");
                return;
              }
              setPicked((current) => (current === key ? null : key));
            }}
          />
        )}
      </div>

      {/* Earth, or the worlds in space. */}
      <div className="absolute top-4 left-1/2 z-20 -translate-x-1/2 lg:top-auto lg:bottom-6">
        <Segmented
          inline
          label={t.placesScale}
          value={scale}
          onChange={(next) => {
            setPicked(null);
            setScale(next);
          }}
          options={[
            { value: "earth", label: t.scaleEarth, icon: Earth },
            { value: "space", label: t.scaleSpace, icon: Orbit },
          ]}
        />
      </div>

      {/* A line on what to do, until something's picked. */}
      {!shown && !selectedId && scale === "earth" && (
        <Hint className="lg:bottom-20">{t.placesHint}</Hint>
      )}

      {/* On a computer, beside the globe: every work with a place on the
          left (the card's side, so it gives way to the card), every place
          on the right, where a picked one lists its works. */}
      {wide && !cardShown && (
        <SideList
          side="left"
          width={side}
          wider={wider}
          label={t.placesWorks(PLACED_WORKS.length)}
          icon={<Film className="size-3.5 text-marquee" aria-hidden />}
        >
          {PLACED_WORKS.map((work) => (
            <li key={work.id}>
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  onSelect(work.id);
                }}
                className={SIDE_ROW}
              >
                <span className="relative h-8 w-5.5 shrink-0 overflow-hidden rounded-xs ring-1 ring-tint/15">
                  <Poster work={work} compact />
                </span>
                <span className="min-w-0 flex-1 truncate">{titleOf(work)}</span>
                <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                  {work.releaseDate.slice(0, 4)}
                </span>
              </button>
            </li>
          ))}
        </SideList>
      )}
      {wide && (
        <SideList
          side="right"
          width={side}
          wider={wider}
          label={
            shown
              ? spot
                ? placeLabel(spot, locale === "ja")
                : locale === "ja"
                  ? shown.nameJa
                  : shown.name
              : t.placesIndex
          }
          icon={<MapPin className="size-3.5 text-marquee" aria-hidden />}
          onBack={shown ? () => setPicked(null) : undefined}
          backLabel={t.placesIndex}
          listLabel={
            shown ? t.worksHere(locale === "ja" ? shown.nameJa : shown.name) : t.placesIndex
          }
        >
          {shown
            ? shown.works.map((id) => {
                const work = WORK_BY_ID.get(id)!;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onSelect(id)}
                      aria-pressed={id === selectedId}
                      className={cn(SIDE_ROW, "aria-pressed:bg-marquee/10")}
                    >
                      <span className="relative h-8 w-5.5 shrink-0 overflow-hidden rounded-xs ring-1 ring-tint/15">
                        <Poster work={work} compact />
                      </span>
                      <span className="min-w-0 flex-1 truncate">{titleOf(work)}</span>
                    </button>
                  </li>
                );
              })
            : (scale === "earth" ? EARTH_INDEX : SPACE_INDEX).map((place) => (
                <li key={place.key}>
                  <button type="button" onClick={() => setPicked(place.key)} className={SIDE_ROW}>
                    <span className="min-w-0 flex-1 truncate">
                      {"lat" in place
                        ? placeLabel(place, locale === "ja")
                        : locale === "ja"
                          ? place.nameJa
                          : place.name}
                    </span>
                    <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                      {t.routeCount(place.works.length)}
                    </span>
                  </button>
                </li>
              ))}
        </SideList>
      )}

      {/* A picked place: its works, to open (on a computer, in the list
          on the right). */}
      {shown && !wide && (
        <section
          aria-label={
            spot ? placeLabel(spot, locale === "ja") : locale === "ja" ? shown.nameJa : shown.name
          }
          className="absolute right-4 bottom-24 z-20 flex max-h-[45dvh] w-[min(22rem,calc(100vw-2rem))] flex-col gap-2 rounded-surface hud-glass p-3 lg:right-28 lg:bottom-6"
        >
          <header className="flex items-center gap-2">
            <MapPin
              className="size-4 shrink-0 text-marquee drop-shadow-[0_0_4px_currentColor]"
              aria-hidden
            />
            <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">
              {spot
                ? placeLabel(spot, locale === "ja")
                : locale === "ja"
                  ? shown.nameJa
                  : shown.name}
            </h2>
            {spot?.fictional && (
              <span className="shrink-0 rounded-full border border-tint/15 px-1.5 text-[0.6875rem]/4 text-muted-foreground">
                {t.fictionalPlace}
              </span>
            )}
            <button
              type="button"
              onClick={() => setPicked(null)}
              className={ICON_BUTTON}
              aria-label={t.close}
            >
              <X className="size-4" />
            </button>
          </header>
          <ol
            aria-label={t.worksHere(locale === "ja" ? shown.nameJa : shown.name)}
            className="flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain"
          >
            {shown.works.map((id) => {
              const work = WORK_BY_ID.get(id)!;
              return (
                <WorkRow
                  key={id}
                  work={work}
                  selected={id === selectedId}
                  onSelect={() => {
                    setPicked(null);
                    onSelect(id);
                  }}
                  id={`place-${id}`}
                />
              );
            })}
          </ol>
        </section>
      )}
    </main>
  );
}

const SIDE_ROW =
  "flex w-full items-center gap-2 rounded-item px-1.5 py-1 text-left text-xs transition-colors hover:bg-tint/8 focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none";

// A list along one side of the globe, the full height between the bars,
// scrolling on its own.
function SideList({
  side,
  width,
  wider = false,
  label,
  icon,
  onBack,
  backLabel,
  listLabel,
  children,
}: {
  side: "left" | "right";
  width: number;
  wider?: boolean;
  label: string;
  icon: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
  listLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={label}
      style={{ width }}
      className={cn(
        "absolute bottom-6 z-20 flex flex-col gap-2 rounded-surface hud-glass p-3",
        // Below the top bar where it lines the top (xl); else from the top.
        side === "left" ? "left-6" : wider ? "right-6" : "right-28",
        wider ? "top-24" : "top-6",
      )}
    >
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="-mb-1 flex items-center gap-0.5 self-start rounded-full py-0.5 pr-2 pl-1 text-xs text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" aria-hidden />
          {backLabel}
        </button>
      )}
      <h2 className="flex items-center gap-2 text-xs font-medium">
        {icon}
        <span className="min-w-0 truncate">{label}</span>
      </h2>
      <ol
        aria-label={listLabel ?? label}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
      >
        {children}
      </ol>
    </section>
  );
}
