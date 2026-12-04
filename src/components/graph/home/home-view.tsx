import {
  CalendarClock,
  ChartColumnBig,
  Check,
  ChevronRight,
  History,
  LayoutGrid,
  Map as MapIcon,
  Milestone,
  Play,
  Route as RouteIcon,
  Users,
} from "lucide-react";
import * as m from "motion/react-m";
import { useMemo } from "react";

import { WORKS, type WorkNode } from "@/data/works";
import type { ViewMode } from "@/lib/graph/layout";
import { useI18n } from "@/lib/i18n";
import { journeyIndex, RECOMMENDED } from "@/lib/next-up";
import { progressOf } from "@/lib/progress";
import { cn } from "@/lib/utils";
import { useWatched } from "@/lib/watched";

import type { DisplayTarget } from "../views";
import { Horizon } from "./horizon";
import { Coming, Recent, Regulars, RouteRows } from "./lists";
import { MiniMap } from "./mini-map";
import { CaughtUp, NextWork, UpNext } from "./next-work";
import { Rail } from "./rail";
import { Gauge, PhaseBars, WorkCells, YearBars } from "./readouts";
import { FOCUS, ITEM, Widget } from "./shared";

interface Props {
  // The work whose card is open, marked on the map.
  selectedId: string | null;
  // Each opens its card here, over home; only the links named for a view
  // (and the bar) move to it.
  onOpenWork: (id: string) => void;
  onOpenProgress: () => void;
  onOpenRoute: (id: string) => void;
  onOpenCharacter: (id: string) => void;
  // Into one of the views, in the order given.
  onExplore: (target: DisplayTarget, order?: ViewMode) => void;
  // To the list, picking works to mark watched.
  onMarkInList: () => void;
}

// The home dashboard, as a hologram table: the connections map round the
// next work fills the middle, the places' globe rising beneath it like a
// horizon, the whole order as a scale across the top. The readouts stand
// either side, clear of them, mostly as pictures: on the left the viewer's
// own (what to watch, how far through, what they watched last, routes); on
// the right the universe's (what's coming, every work, the years, the faces
// seen most). Each leads into its view. On a phone they stack, the map and
// the globe as blocks of their own.
export function HomeView({
  selectedId,
  onOpenWork,
  onOpenProgress,
  onOpenRoute,
  onOpenCharacter,
  onExplore,
  onMarkInList,
}: Props) {
  const { t, titleOf } = useI18n();
  const watched = useWatched();
  const index = useMemo(() => journeyIndex(watched), [watched]);
  const progress = useMemo(() => progressOf(watched), [watched]);
  const next: WorkNode | undefined = RECOMMENDED[index];

  return (
    <main
      aria-label={t.displayHome}
      className={cn(
        "relative h-dvh overflow-y-auto overscroll-contain hud-ground lg:overflow-hidden",
        // Clear of the command bar: along the bottom on phones, the controls'
        // column on the right (lg), then the bar along the top (xl).
        "px-4 pt-5 pb-28 sm:px-6 lg:pt-20 lg:pr-28 lg:pb-5 lg:pl-6 xl:pt-22 xl:pr-6",
      )}
    >
      <m.div
        variants={{ shown: { transition: { staggerChildren: 0.05 } } }}
        initial="hidden"
        animate="shown"
        className="mx-auto flex max-w-[120rem] flex-col gap-8 lg:grid lg:h-full lg:grid-cols-[17rem_minmax(0,1fr)_16rem] lg:gap-6 xl:grid-cols-[20rem_minmax(0,1fr)_19rem] xl:gap-10"
      >
        {/* Left, the viewer's own: what to watch, how far through they are,
            what they watched last, and their routes. */}
        <Column label={t.homeYou}>
          <Widget
            icon={Play}
            title={t.homeNext}
            actions={[{ label: t.homeMarkMany, onClick: onMarkInList }]}
          >
            {next ? (
              <NextWork work={next} onOpen={onOpenWork} onOpenCharacter={onOpenCharacter} />
            ) : (
              <CaughtUp />
            )}
            <UpNext index={index} watched={watched} onOpen={onOpenWork} />
          </Widget>
          <Widget
            icon={ChartColumnBig}
            title={t.progress}
            actions={[{ label: t.homeDetails, onClick: onOpenProgress }]}
          >
            <Gauge works={progress.works} minutes={progress.minutes} />
            <PhaseBars phases={progress.phases} />
          </Widget>
          <Widget icon={Check} title={t.homeRecent}>
            <Recent watched={watched} onOpen={onOpenWork} />
          </Widget>
          <Widget
            icon={RouteIcon}
            title={t.routes}
            // On a short screen they give way: search and the menu list them too.
            className="lg:[@media(max-height:860px)]:hidden"
          >
            <RouteRows onPick={onOpenRoute} />
          </Widget>
        </Column>

        {/* The middle: the map and the globe beneath the order's scale. */}
        <m.div variants={ITEM} className="relative flex min-h-0 flex-col gap-6 lg:-mb-5">
          <section aria-label={t.homeJourney} className="relative z-10 flex flex-col gap-1.5">
            <div className="flex items-baseline gap-2 font-mono text-xs">
              <Milestone className="size-3.5 self-center text-marquee" aria-hidden />
              <h2 className="text-marquee">{t.homeJourney}</h2>
              <span className="min-w-0 truncate text-muted-foreground tabular-nums">
                {String(Math.min(index + 1, RECOMMENDED.length)).padStart(2, "0")} /{" "}
                {RECOMMENDED.length}
                {next && ` · ${titleOf(next)}`}
              </span>
            </div>
            <Rail index={index} watched={watched} />
          </section>
          <MiniMap watched={watched} selectedId={selectedId} onOpen={onOpenWork} />
          <Horizon
            selectedId={selectedId}
            onOpenPlaces={() => onExplore("places")}
            onOpenWork={onOpenWork}
          />
          <button
            type="button"
            onClick={() => onExplore("map", "recommended")}
            className={cn(
              "absolute top-16 right-0 z-10 hidden items-center gap-1 rounded-full bg-background/60 px-2.5 py-1 text-xs text-muted-foreground backdrop-blur transition-colors hover:text-foreground lg:inline-flex",
              FOCUS,
            )}
          >
            <MapIcon className="size-3.5 text-marquee" aria-hidden />
            {t.homeOnMap}
            <ChevronRight className="size-3" aria-hidden />
          </button>
        </m.div>

        {/* Right, the universe's: what's coming, every work, the years,
            and the faces seen most. */}
        <Column label={t.homeUniverse}>
          <Widget icon={CalendarClock} title={t.upcoming}>
            <Coming onOpen={onOpenWork} />
          </Widget>
          <Widget icon={LayoutGrid} title={t.homeAllWorks(WORKS.length)}>
            <WorkCells watched={watched} onOpen={onOpenWork} />
          </Widget>
          <Widget
            icon={History}
            title={t.homeYears}
            actions={[
              { label: t.modeRelease, onClick: () => onExplore("works", "release") },
              { label: t.modeChronology, onClick: () => onExplore("works", "chronology") },
            ]}
          >
            <YearBars watched={watched} />
          </Widget>
          <Widget
            icon={Users}
            title={t.homeRegulars}
            actions={[{ label: t.displayCharacters, onClick: () => onExplore("characters") }]}
          >
            <Regulars onOpen={onOpenCharacter} />
          </Widget>
        </Column>
      </m.div>
    </main>
  );
}

// One side of home, its readouts under a quiet label: whose they are.
function Column({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className="flex min-h-0 flex-col gap-7 lg:gap-5 lg:overflow-hidden">
      <p className="font-mono text-[0.625rem] tracking-widest text-muted-foreground/70">{label}</p>
      {children}
    </section>
  );
}
