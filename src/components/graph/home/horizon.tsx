// The places' globe at the foot of home.

import { ChevronRight, Earth, X } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { placeLabel, SPOTS } from "@/data/locations";
import { holdBoot } from "@/lib/boot";
import { WORK_BY_ID } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { useNear } from "@/lib/use-near";
import { useSize } from "@/lib/use-size";
import { cn } from "@/lib/utils";

import { Poster } from "../poster";
import { FOCUS } from "./shared";

// The globe and its map of the world load only when home is shown.
const HomeGlobe = lazy(() => import("./home-globe"));

// The places' globe rising at the foot of the middle like a horizon, only
// most of it above the edge; on a phone a block of its own. It turns to the
// open card's work. A pin lists the works set there, each opening its
// card; the label opens the places.
export function Horizon({
  selectedId,
  onOpenPlaces,
  onOpenWork,
}: {
  selectedId: string | null;
  onOpenPlaces: () => void;
  onOpenWork: (id: string) => void;
}) {
  const { t, titleOf, locale } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const { width } = useSize(ref);
  // The globe's libraries are the heaviest on home: on a phone, where it's
  // far down the page, they load only as it nears the screen.
  const near = useNear(ref);
  const size = Math.round(Math.min(width * 0.62, 480));
  // Showing from the start (on a computer), it holds the boot screen until
  // it's painted, so it doesn't arrive a beat after everything else.
  const shown = size > 0 && near;
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!shown || release.current) return;
    release.current = holdBoot();
  }, [shown]);
  useEffect(() => () => release.current?.(), []);
  const [picked, setPicked] = useState<string | null>(null);
  const spot = SPOTS.find((s) => s.key === picked);
  return (
    <div
      ref={ref}
      className="relative flex h-72 justify-center overflow-hidden lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[42%]"
    >
      {shown && (
        <div
          className="pointer-events-auto absolute top-0 lg:top-auto lg:bottom-0 lg:translate-y-[22%]"
          style={{ width: size, height: size }}
        >
          <Suspense fallback={<Skeleton className="size-full rounded-full" />}>
            <HomeGlobe
              size={size}
              selectedId={selectedId}
              picked={picked}
              onPick={(key) => setPicked(key === picked ? null : key)}
              onReady={() => release.current?.()}
            />
          </Suspense>
        </div>
      )}
      {spot && (
        <div className="pointer-events-auto absolute top-2 left-1/2 z-10 flex w-64 -translate-x-1/2 flex-col gap-1.5 rounded-item hud-glass p-2.5">
          <div className="flex items-center gap-1.5 text-xs">
            <Earth className="size-3.5 text-marquee" aria-hidden />
            <span className="min-w-0 flex-1 truncate font-medium">
              {placeLabel(spot, locale === "ja")}
            </span>
            <button
              type="button"
              onClick={() => setPicked(null)}
              aria-label={t.close}
              className={cn(
                "rounded-full p-0.5 text-muted-foreground hover:text-foreground",
                FOCUS,
              )}
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
          <ul className="flex max-h-36 flex-col overflow-y-auto">
            {spot.works
              .flatMap((id) => WORK_BY_ID.get(id) ?? [])
              .map((work) => (
                <li key={work.id}>
                  <button
                    type="button"
                    onClick={() => onOpenWork(work.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-item p-1  text-left text-xs hover:bg-tint/8",
                      FOCUS,
                    )}
                  >
                    <span className="relative h-7 w-5 shrink-0 overflow-hidden rounded-item">
                      <Poster work={work} compact />
                    </span>
                    <span className="truncate">{titleOf(work)}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={onOpenPlaces}
        className={cn(
          "pointer-events-auto absolute bottom-2 inline-flex items-center gap-1 rounded-full bg-background/60 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground lg:bottom-4",
          FOCUS,
        )}
      >
        <Earth className="size-3.5 text-marquee" aria-hidden />
        {t.displayPlaces}
        <ChevronRight className="size-3" aria-hidden />
      </button>
    </div>
  );
}
