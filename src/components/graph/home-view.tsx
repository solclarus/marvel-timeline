import {
  CalendarClock,
  ChartColumnBig,
  Check,
  CheckCheck,
  ChevronRight,
  Earth,
  Eye,
  GitFork,
  History,
  Map as MapIcon,
  Milestone,
  Play,
  Route as RouteIcon,
  Users,
  X,
} from "lucide-react";
import * as m from "motion/react-m";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  TransformComponent,
  TransformWrapper,
  type ReactZoomPanPinchRef,
} from "react-zoom-pan-pinch";

import { Skeleton } from "@/components/ui/skeleton";
import { placeLabel, SPOTS } from "@/data/locations";
import { ROUTES } from "@/data/routes";
import { FRANCHISE_META, isUpcoming, MEDIA, WORKS, type WorkNode } from "@/data/works";
import { charactersIn } from "@/lib/characters";
import { DEFAULT_VISIBLE_GROUPS, type Grouping } from "@/lib/graph/groups";
import { canvasSize, computeLayout, pointToPx, type ViewMode } from "@/lib/graph/layout";
import { graphForView, WORK_BY_ID, WORK_GRAPHS } from "@/lib/graph/relations";
import { routeWorks } from "@/lib/graph/watch-order";
import { useI18n } from "@/lib/i18n";
import { motionMs } from "@/lib/motion";
import { comingSoon, journeyIndex, RECOMMENDED } from "@/lib/next-up";
import { progressOf, type Progress, type Tally } from "@/lib/progress";
import { daysUntil, formatRelease } from "@/lib/release-date";
import { runtimeOf, totalRuntime } from "@/lib/runtime";
import { useWide } from "@/lib/use-wide";
import { cn } from "@/lib/utils";
import { toggleWatched, useWatched } from "@/lib/watched";

import { Portrait } from "./portrait";
import { Poster } from "./poster";
import type { DisplayTarget } from "./views";

// The globe and its map of the world load only when home is shown.
const HomeGlobe = lazy(() => import("./home-globe"));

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

const FOCUS = "focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none";

// A list in a widget. On a computer it shows only the whole rows that fit:
// the rest wrap into a second column, past the widget's edge and out of
// sight, rather than being cut in half. Its items are `w-full shrink-0`.
const ROWS =
  "flex flex-col lg:min-h-0 lg:flex-1 lg:flex-wrap lg:content-start lg:gap-x-12 lg:overflow-hidden";

const share = ({ watched, total }: Tally) => (total > 0 ? watched / total : 0);

// The home dashboard, as a hologram table: the connections map round the
// next work fills the middle, the places' globe rising beneath it like a
// horizon, the whole order as a scale across the top. The readouts stand
// either side, clear of them: on the left what to watch and how far
// through the viewer is; on the right what's coming, who's in it, routes,
// what was watched last and every franchise. Each leads into its view. On
// a phone they stack, the map and the globe as blocks of their own.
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
        <div className="flex min-h-0 flex-col gap-7 lg:gap-5">
          <Widget
            icon={Play}
            title={t.homeNext}
            actions={[{ label: t.homeMarkMany, onClick: onMarkInList }]}
            className="lg:flex-1 lg:shrink"
          >
            {next ? <NextWork work={next} onOpen={onOpenWork} /> : <CaughtUp />}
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
        </div>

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

        <div className="flex min-h-0 flex-col gap-7 lg:gap-5">
          <Widget icon={CalendarClock} title={t.upcoming} className="lg:min-h-16 lg:shrink">
            <Coming onOpen={onOpenWork} />
          </Widget>
          <Widget
            icon={Users}
            title={t.homeCast}
            actions={[{ label: t.displayCharacters, onClick: () => onExplore("characters") }]}
          >
            <Cast work={next} onOpen={onOpenCharacter} />
          </Widget>
          <Widget icon={RouteIcon} title={t.routes} className="lg:min-h-16 lg:shrink">
            <RouteRows onPick={onOpenRoute} />
          </Widget>
          <Widget icon={Check} title={t.homeRecent} className="lg:min-h-16 lg:flex-1 lg:shrink">
            <Recent watched={watched} onOpen={onOpenWork} />
          </Widget>
          <Widget
            icon={ChartColumnBig}
            title={t.byFranchise}
            className="lg:min-h-16 lg:flex-1 lg:shrink lg:[@media(max-height:960px)]:hidden"
          >
            <FranchiseList franchises={progress.franchises} />
          </Widget>
        </div>
      </m.div>
    </main>
  );
}

// A fade alone: the columns fill the screen to its foot, so a rise would
// push past it for a moment.
const ITEM = {
  hidden: { opacity: 0 },
  shown: { opacity: 1, transition: { duration: 0.35 } },
} as const;

// One readout, straight on the ground: a heading with its links, a hairline
// under it, then what it shows. No frame of its own.
function Widget({
  icon: Icon,
  title,
  actions = [],
  className,
  children,
}: {
  icon: typeof Play;
  title: string;
  actions?: Array<{ label: string; onClick: () => void }>;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <m.section
      variants={ITEM}
      aria-label={title}
      className={cn(
        "flex min-w-0 shrink-0 flex-col gap-3 lg:min-h-0 lg:overflow-hidden",
        className,
      )}
    >
      <header className="flex items-center gap-2 border-b border-marquee/15 pb-1.5">
        <Icon className="size-3.5 text-marquee drop-shadow-[0_0_4px_currentColor]" aria-hidden />
        <h2 className="min-w-0 flex-1 truncate font-mono text-xs text-marquee">{title}</h2>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            onClick={action.onClick}
            className={cn(
              "inline-flex shrink-0 items-center gap-0.5 rounded-full py-0.5 pr-1 pl-2 text-xs text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground",
              FOCUS,
            )}
          >
            {action.label}
            <ChevronRight className="size-3" aria-hidden />
          </button>
        ))}
      </header>
      {children}
    </m.section>
  );
}

// How far through what's out: a ring of light round the share, its degree
// ticks turning slowly, with the figures beside it.
function Gauge({ works, minutes }: { works: Tally; minutes: Tally }) {
  const { t } = useI18n();
  const size = 92;
  const c = size / 2;
  const r = 33;
  const length = 2 * Math.PI * r;
  const filled = share(works);
  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0 text-marquee" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          aria-hidden
          className="absolute inset-0 fill-none stroke-current"
        >
          <g className="hologram-spin" style={{ transformOrigin: `${c}px ${c}px` }}>
            {Array.from({ length: 60 }, (_, i) => {
              const a = (i * 6 * Math.PI) / 180;
              const long = i % 5 === 0;
              const outer = r + 10;
              const inner = outer - (long ? 4 : 2);
              return (
                <line
                  key={i}
                  x1={c + Math.cos(a) * inner}
                  y1={c + Math.sin(a) * inner}
                  x2={c + Math.cos(a) * outer}
                  y2={c + Math.sin(a) * outer}
                  strokeOpacity={long ? 0.5 : 0.22}
                />
              );
            })}
          </g>
          <circle cx={c} cy={c} r={r} strokeOpacity={0.14} strokeWidth={5} />
          <circle
            cx={c}
            cy={c}
            r={r}
            strokeWidth={5}
            strokeLinecap="round"
            strokeDasharray={`${length * filled} ${length}`}
            transform={`rotate(-90 ${c} ${c})`}
            className="drop-shadow-[0_0_6px_currentColor] transition-[stroke-dasharray] duration-700"
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-mono text-xl font-medium text-foreground tabular-nums">
          {Math.round(filled * 100)}
          <span className="text-xs text-muted-foreground">%</span>
        </span>
      </div>
      <dl className="flex min-w-0 flex-col gap-1">
        <Readout label={t.statWatched} value={t.worksOf(works.watched, works.total)} />
        <Readout label={t.statTime} value={t.duration(minutes.watched)} />
        <Readout label={t.homeTimeLeft} value={t.duration(minutes.total - minutes.watched)} />
      </dl>
    </div>
  );
}

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="w-16 shrink-0 text-[0.6875rem] text-muted-foreground">{label}</dt>
      <dd className="font-mono text-sm font-medium whitespace-nowrap tabular-nums">{value}</dd>
    </div>
  );
}

// The MCU phase by phase, as short columns of light.
function PhaseBars({ phases }: { phases: Progress["phases"] }) {
  const { t } = useI18n();
  return (
    <ol
      aria-label={t.byPhase}
      className="grid grid-flow-col gap-1.5"
      style={{ gridAutoColumns: "minmax(0, 1fr)" }}
    >
      {phases.map((p) => (
        <li
          key={p.phase}
          className="flex flex-col items-center gap-1"
          aria-label={`${t.phase(p.phase)}: ${t.worksOf(p.watched, p.total)}`}
        >
          <span
            aria-hidden
            className="relative flex h-7 w-full items-end overflow-hidden rounded-xs bg-marquee/10"
          >
            <span
              className="w-full bg-marquee shadow-[0_0_8px_var(--marquee)] transition-[height] duration-700"
              style={{ height: `${share(p) * 100}%` }}
            />
          </span>
          <span
            aria-hidden
            className="font-mono text-[0.625rem] text-muted-foreground tabular-nums"
          >
            {p.phase} · {p.watched}/{p.total}
          </span>
        </li>
      ))}
    </ol>
  );
}

// The next work, open: what it is, what it builds on (ticked once
// watched), how much it leads into, and the two things to do. The one
// framed thing on the page.
function NextWork({ work, onOpen }: { work: WorkNode; onOpen: (id: string) => void }) {
  const { t, titleOf, franchiseLabel } = useI18n();
  const watched = useWatched();
  const runtime = runtimeOf(work);
  const graph = WORK_GRAPHS.all;
  const buildsOn = (graph.incoming.get(work.id) ?? []).map((id) => WORK_BY_ID.get(id)!);
  const leadsTo = (graph.outgoing.get(work.id) ?? []).length;
  // The work just marked, for a moment, so a slip can be taken back: the
  // next one takes its place at once.
  const [marked, setMarked] = useState<WorkNode | null>(null);
  useEffect(() => {
    if (!marked) return;
    const timer = setTimeout(() => setMarked(null), 6000);
    return () => clearTimeout(timer);
  }, [marked]);

  return (
    <div className="flex shrink-0 gap-3 rounded-item bg-marquee/6 p-2.5 shadow-[0_0_30px_-12px_var(--marquee)] ring-1 ring-marquee/35 backdrop-blur-sm">
      <button
        type="button"
        onClick={() => onOpen(work.id)}
        aria-label={titleOf(work)}
        className={cn(
          "relative aspect-2/3 w-16 shrink-0 self-start overflow-hidden rounded-thumb shadow-[0_0_16px_-4px_var(--marquee)] ring-1 ring-marquee/50 2xl:w-20",
          FOCUS,
        )}
      >
        <Poster work={work} loading="eager" compact />
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-col gap-0.5">
          <h3 className="truncate text-base/snug font-semibold">{titleOf(work)}</h3>
          <p className="flex flex-wrap items-center gap-x-1.5 text-[0.6875rem] text-muted-foreground">
            <span
              className={`size-1.5 rounded-full ${FRANCHISE_META[work.franchise].colorClass}`}
              aria-hidden
            />
            {franchiseLabel(work.franchise)}
            {work.phase && <span>· {t.phase(work.phase)}</span>}
            <span className="font-mono tabular-nums">· {work.releaseDate.slice(0, 4)}</span>
            {runtime && (
              <span className="font-mono tabular-nums">· {t.duration(runtime.minutes)}</span>
            )}
          </p>
        </div>
        <div className="flex min-w-0 items-center gap-1.5 text-[0.6875rem]">
          <span className="shrink-0 text-muted-foreground">{t.homeBuildsOn}</span>
          {buildsOn.length > 0 ? (
            <ul className="flex min-w-0 gap-1 overflow-hidden">
              {buildsOn.map((parent) => (
                <li key={parent.id} className="min-w-0 shrink">
                  <button
                    type="button"
                    onClick={() => onOpen(parent.id)}
                    className={cn(
                      "flex max-w-40 items-center gap-1 rounded-full bg-tint/6 py-0.5 pr-2 pl-0.5 transition-colors hover:bg-tint/12",
                      FOCUS,
                    )}
                  >
                    <span className="relative h-4.5 w-3 shrink-0 overflow-hidden rounded-xs">
                      <Poster work={parent} compact />
                    </span>
                    <span className="truncate">{titleOf(parent)}</span>
                    {watched.has(parent.id) && (
                      <Check className="size-3 shrink-0 text-marquee" aria-label={t.watched} />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <span className="truncate">{t.homeStandalone}</span>
          )}
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpen(work.id)}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-full bg-marquee px-3 text-xs font-medium text-background shadow-[0_0_14px_-2px_var(--marquee)] transition-colors hover:bg-marquee/90",
              FOCUS,
            )}
          >
            {t.homeOpen}
            <ChevronRight className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => {
              toggleWatched(work.id);
              setMarked(work);
            }}
            aria-label={t.markWatched(titleOf(work))}
            className={cn(
              "inline-flex h-7 items-center gap-1 rounded-full border border-tint/15 bg-tint/5 px-3 text-xs transition-colors hover:border-tint/25 hover:bg-tint/10",
              FOCUS,
            )}
          >
            <Eye className="size-3.5 text-marquee" aria-hidden />
            {t.watched}
          </button>
          {leadsTo > 0 && !marked && (
            <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
              <GitFork className="size-3 rotate-180" aria-hidden />
              {t.homeLeadsTo(leadsTo)}
            </span>
          )}
          <output className="flex min-w-0 items-center gap-1 text-[0.6875rem] text-muted-foreground">
            {marked && (
              <>
                <span className="min-w-0 truncate">{t.homeMarked(titleOf(marked))}</span>
                <button
                  type="button"
                  onClick={() => {
                    toggleWatched(marked.id);
                    setMarked(null);
                  }}
                  className={cn(
                    "shrink-0 rounded-full px-1.5 text-marquee transition-colors hover:bg-tint/10",
                    FOCUS,
                  )}
                >
                  {t.undo}
                </button>
              </>
            )}
          </output>
        </div>
      </div>
    </div>
  );
}

// Everything out is watched.
function CaughtUp() {
  const { t } = useI18n();
  return (
    <p className="flex items-center gap-2 rounded-item bg-marquee/6 p-3 text-sm ring-1 ring-marquee/35">
      <CheckCheck className="size-4 shrink-0 text-marquee" aria-hidden />
      {t.homeCaughtUp}
    </p>
  );
}

// The few after the next one, numbered by their place in the order.
function UpNext({
  index,
  watched,
  onOpen,
}: {
  index: number;
  watched: ReadonlySet<string>;
  onOpen: (id: string) => void;
}) {
  const { t, titleOf } = useI18n();
  const works = RECOMMENDED.slice(index + 1, index + 9);
  if (works.length === 0) return null;
  return (
    <ol aria-label={t.homeThen} className={cn(ROWS, "gap-y-0.5")}>
      {works.map((work, i) => {
        const seen = watched.has(work.id);
        return (
          // A phone lists four; a computer as many as fit.
          <li key={work.id} className={cn("w-full shrink-0", i >= 4 && "hidden lg:block")}>
            <button
              type="button"
              onClick={() => onOpen(work.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-item py-1 text-left transition-colors hover:bg-tint/5",
                (seen || isUpcoming(work)) && "opacity-55",
                FOCUS,
              )}
            >
              <span className="w-5 shrink-0 font-mono text-[0.625rem] text-marquee tabular-nums">
                {String(work.recommendedOrder).padStart(2, "0")}
              </span>
              <span className="relative h-8 w-5.5 shrink-0 overflow-hidden rounded-item ring-1 ring-tint/15">
                <Poster work={work} compact />
              </span>
              <span className="min-w-0 flex-1 truncate text-xs">{titleOf(work)}</span>
              {seen && <Check className="size-3 shrink-0 text-marquee" aria-label={t.watched} />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// The map the works open on, MCU alone, as laid out there.
const MAP_GROUPING: Grouping = {
  by: "franchise",
  visible: new Set(DEFAULT_VISIBLE_GROUPS.franchise),
};
const mapLayout = () => {
  const graph = graphForView(MEDIA, MAP_GROUPING);
  const layout = computeLayout("recommended", MAP_GROUPING, graph, "poster");
  return { graph, layout, canvas: canvasSize(layout) };
};

// How large the map's posters are drawn here at first, against the map's
// own.
const MAP_SCALE = 0.45;
// Where the opening work sits, top to bottom: the middle.
const MAP_FOCUS_Y = 0.5;
const AVENGERS = WORKS.find((w) => w.thread === "avengers");
// The map fades out toward its edges, under the readouts either side, the
// scale above and the globe below.
const MAP_MASK = {
  maskImage:
    "linear-gradient(to right, transparent, black 8%, black 92%, transparent), linear-gradient(to bottom, transparent, black 8%, black 80%, transparent)",
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
} as const;

// The connections map, as the map draws it, to move about in: drag to pan,
// the wheel or a pinch to zoom (on a phone, two fingers). Posters and lines, watched ones lit, the
// open card's work marked; a poster opens its card. It opens where the map
// itself does, at the Avengers.
function MiniMap({
  watched,
  selectedId,
  onOpen,
}: {
  watched: ReadonlySet<string>;
  selectedId: string | null;
  onOpen: (id: string) => void;
}) {
  const { titleOf } = useI18n();
  const { graph, layout, canvas } = useMemo(() => mapLayout(), []);
  const ref = useRef<HTMLDivElement>(null);
  const size = useSize(ref);
  const transform = useRef<ReactZoomPanPinchRef | null>(null);
  const wide = useWide();
  // The open card's work and those just before and after it.
  const related = new Set(
    selectedId
      ? [
          selectedId,
          ...(graph.incoming.get(selectedId) ?? []),
          ...(graph.outgoing.get(selectedId) ?? []),
        ]
      : [],
  );
  // Where a press began: a drag that ends on a poster doesn't open it.
  const pressed = useRef({ x: 0, y: 0 });
  const { width: w, height: h } = layout.metrics.node;
  const at = (id: string) => {
    const point = layout.positions.get(id);
    return point && pointToPx(point, canvas);
  };
  const opening = (AVENGERS && at(AVENGERS.id)) || { x: canvas.width / 2, y: canvas.height / 2 };
  // A card opened anywhere on home brings its work to the middle.
  useEffect(() => {
    const ref = transform.current;
    const point = selectedId ? layout.positions.get(selectedId) : undefined;
    if (!ref || !point || size.width === 0) return;
    const { x, y } = pointToPx(point, canvas);
    const { scale } = ref.instance.state;
    ref.setTransform(size.width / 2 - x * scale, size.height / 2 - y * scale, scale, motionMs(450));
  }, [selectedId, layout, canvas, size.width, size.height]);
  const works = graph.works.flatMap((work) => {
    const p = at(work.id);
    return p ? [{ work, ...p }] : [];
  });
  const edges = graph.edges.flatMap((edge) => {
    const from = at(edge.from);
    const to = at(edge.to);
    return from && to ? [{ kind: edge.kind, from, to, fromId: edge.from, toId: edge.to }] : [];
  });

  return (
    <div
      ref={ref}
      style={MAP_MASK}
      onPointerDownCapture={(event) => {
        pressed.current = { x: event.clientX, y: event.clientY };
      }}
      className="relative h-80 w-full shrink-0 touch-pan-y lg:absolute lg:-inset-x-6 lg:top-10 lg:bottom-[36%] lg:size-auto lg:cursor-grab lg:touch-none lg:active:cursor-grabbing xl:-inset-x-8"
    >
      {size.width > 0 && (
        <TransformWrapper
          minScale={0.15}
          maxScale={1.2}
          initialScale={MAP_SCALE}
          onInit={(ref) => {
            transform.current = ref;
          }}
          initialPositionX={size.width / 2 - opening.x * MAP_SCALE}
          initialPositionY={size.height * MAP_FOCUS_Y - opening.y * MAP_SCALE}
          limitToBounds={false}
          centerOnInit={false}
          doubleClick={{ disabled: true }}
          wheel={{ step: 0.04 }}
          // On a phone one finger scrolls the page past it; two pinch and
          // move it.
          panning={{ disabled: !wide }}
        >
          <TransformComponent wrapperClass="!size-full" contentClass="!items-start">
            <div className="relative" style={{ width: canvas.width, height: canvas.height }}>
              <svg
                width={canvas.width}
                height={canvas.height}
                aria-hidden
                className="pointer-events-none absolute inset-0 text-foreground"
              >
                {edges.map(({ fromId, toId, from, to, kind }) => {
                  const lit = selectedId !== null && (fromId === selectedId || toId === selectedId);
                  const seen = watched.has(fromId) && watched.has(toId);
                  const y1 = from.y + h / 2;
                  const y2 = to.y - h / 2;
                  const mid = (y1 + y2) / 2;
                  return (
                    <path
                      key={`${fromId}-${toId}`}
                      d={
                        y2 > y1
                          ? `M${from.x} ${y1}V${mid}H${to.x}V${y2}`
                          : `M${from.x} ${y1}L${to.x} ${y2}`
                      }
                      fill="none"
                      stroke={lit || seen ? "var(--marquee)" : "currentColor"}
                      strokeOpacity={lit ? 0.95 : seen ? 0.6 : 0.16}
                      strokeWidth={lit ? 4 : 2.5}
                      strokeDasharray={kind === "reference" ? "8 8" : undefined}
                    />
                  );
                })}
              </svg>
              {works.map(({ work, x, y }) => {
                const seen = watched.has(work.id);
                const picked = work.id === selectedId;
                const near = related.has(work.id);
                return (
                  <button
                    key={work.id}
                    type="button"
                    tabIndex={-1}
                    aria-label={titleOf(work)}
                    title={titleOf(work)}
                    onClick={(event) => {
                      const moved = Math.hypot(
                        event.clientX - pressed.current.x,
                        event.clientY - pressed.current.y,
                      );
                      if (moved < 6) onOpen(work.id);
                    }}
                    className={cn(
                      "absolute overflow-hidden rounded-md ring-1 transition-[opacity,box-shadow] hover:opacity-100 hover:ring-marquee",
                      picked
                        ? "opacity-100 shadow-[0_0_24px_var(--marquee)] ring-4 ring-marquee"
                        : near
                          ? "opacity-100 ring-2 ring-marquee"
                          : selectedId
                            ? "opacity-25 ring-tint/15"
                            : seen
                              ? "opacity-100 ring-2 ring-marquee/70"
                              : "opacity-40 ring-tint/20",
                    )}
                    style={{ left: x - w / 2, top: y - h / 2, width: w, height: h }}
                  >
                    <Poster work={work} compact />
                  </button>
                );
              })}
            </div>
          </TransformComponent>
        </TransformWrapper>
      )}
    </div>
  );
}

// An element's size, kept up to date.
function useSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current!;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize((current) =>
        Math.abs(current.width - width) > 2 || Math.abs(current.height - height) > 2
          ? { width, height }
          : current,
      );
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// The places' globe rising at the foot of the middle like a horizon, only
// most of it above the edge; on a phone a block of its own. It turns to the
// open card's work. A pin lists the works set there, each opening its
// card; the label opens the places.
function Horizon({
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
  const size = Math.round(Math.min(width * 0.62, 480));
  const [picked, setPicked] = useState<string | null>(null);
  const spot = SPOTS.find((s) => s.key === picked);
  return (
    <div
      ref={ref}
      className="relative flex h-72 justify-center overflow-hidden lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:h-[42%]"
    >
      {size > 0 && (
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

// What's coming, soonest first, each with how long to wait; the soonest's
// countdown large.
function Coming({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, titleOf, locale } = useI18n();
  const works = useMemo(() => comingSoon(5), []);
  return (
    <ol className={cn(ROWS, "gap-y-1")}>
      {works.map((work, i) => {
        const days = daysUntil(work);
        return (
          <li key={work.id} className="w-full shrink-0">
            <button
              type="button"
              onClick={() => onOpen(work.id)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-item py-1 text-left transition-colors hover:bg-tint/5",
                FOCUS,
              )}
            >
              <span className="relative h-9 w-6 shrink-0 overflow-hidden rounded-item ring-1 ring-tint/15">
                <Poster work={work} compact />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs">{titleOf(work)}</span>
                <span className="block font-mono text-[0.625rem] text-muted-foreground tabular-nums">
                  {formatRelease(work, locale)}
                </span>
              </span>
              {days !== null && (
                <span
                  className={cn(
                    "shrink-0 font-mono text-marquee tabular-nums",
                    i === 0
                      ? "text-lg font-medium drop-shadow-[0_0_6px_var(--marquee)]"
                      : "text-[0.6875rem]",
                  )}
                >
                  {days === 0 ? t.outToday : t.inDays(days)}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

// Who's in the next work, credited first: faces to follow into their own
// works.
function Cast({ work, onOpen }: { work: WorkNode | undefined; onOpen: (id: string) => void }) {
  const { locale } = useI18n();
  const cast = useMemo(() => (work ? charactersIn(work.id).slice(0, 8) : []), [work]);
  return (
    <ul className="grid grid-cols-4 content-start gap-x-2 gap-y-2.5 sm:grid-cols-8 lg:grid-cols-4">
      {cast.map(({ character, appearance }) => (
        <li key={character.id} className="min-w-0">
          <button
            type="button"
            onClick={() => onOpen(character.id)}
            className={cn(
              "group flex w-full flex-col items-center gap-1 rounded-item p-0.5 text-center",
              appearance === "cameo" && "opacity-60",
              FOCUS,
            )}
          >
            <Portrait
              character={character}
              className="size-10 transition-shadow group-hover:shadow-[0_0_12px_-2px_var(--marquee)]"
            />
            <span className="w-full truncate text-[0.625rem] text-muted-foreground group-hover:text-foreground">
              {locale === "ja" ? character.nameJa : character.name}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Works out each year, a column per year: lit as far as watched, what's
// still to come left hollow.
function YearBars({ watched }: { watched: ReadonlySet<string> }) {
  const { t } = useI18n();
  const years = useMemo(() => {
    const byYear = new Map<number, WorkNode[]>();
    for (const work of WORKS) {
      const year = Number(work.releaseDate.slice(0, 4));
      byYear.set(year, [...(byYear.get(year) ?? []), work]);
    }
    const all = [...byYear.keys()];
    const first = Math.min(...all);
    const last = Math.max(...all);
    return Array.from({ length: last - first + 1 }, (_, i) => ({
      year: first + i,
      works: byYear.get(first + i) ?? [],
    }));
  }, []);
  const most = Math.max(...years.map((y) => y.works.length));
  return (
    <div className="flex h-20 shrink-0 flex-col gap-1">
      <ol className="flex min-h-0 flex-1 items-end gap-px">
        {years.map(({ year, works }) => {
          const seen = works.filter((w) => watched.has(w.id)).length;
          const coming = works.filter((w) => isUpcoming(w)).length;
          return (
            <li
              key={year}
              title={`${year}: ${t.worksOf(seen, works.length)}`}
              className="flex h-full min-w-0 flex-1 flex-col justify-end"
            >
              <span
                className="flex w-full flex-col-reverse overflow-hidden rounded-t-xs"
                style={{ height: `${(works.length / most) * 100}%` }}
              >
                <span
                  className="w-full bg-marquee shadow-[0_0_6px_var(--marquee)]"
                  style={{ flexGrow: seen }}
                />
                <span
                  className="w-full bg-tint/15"
                  style={{ flexGrow: works.length - seen - coming }}
                />
                <span
                  className="w-full border border-dashed border-tint/25"
                  style={{ flexGrow: coming }}
                />
              </span>
            </li>
          );
        })}
      </ol>
      <div className="flex justify-between font-mono text-[0.625rem] text-muted-foreground tabular-nums">
        <span>{years[0].year}</span>
        <span>{years[Math.floor(years.length / 2)].year}</span>
        <span>{years.at(-1)!.year}</span>
      </div>
    </div>
  );
}

// Every franchise: a name, a thin bar and the figure, one line each.
function FranchiseList({ franchises }: { franchises: Progress["franchises"] }) {
  const { t, franchiseLabel } = useI18n();
  return (
    <ul className={cn(ROWS, "gap-y-1.5")}>
      {franchises.map((f) => (
        <li
          key={f.franchise}
          className="grid w-full shrink-0 grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-x-3 text-[0.6875rem]"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <span
              className={`size-1.5 shrink-0 rounded-full ${FRANCHISE_META[f.franchise].colorClass}`}
              aria-hidden
            />
            <span className="truncate">{franchiseLabel(f.franchise)}</span>
          </span>
          <span aria-hidden className="h-1 overflow-hidden rounded-full bg-marquee/15">
            <span
              className="block h-full rounded-full bg-marquee shadow-[0_0_6px_var(--marquee)]"
              style={{ width: `${share(f) * 100}%` }}
            />
          </span>
          <span className="text-right font-mono text-muted-foreground tabular-nums">
            {t.worksOf(f.watched, f.total)}
          </span>
        </li>
      ))}
    </ul>
  );
}

// The works marked watched last, newest first.
function Recent({
  watched,
  onOpen,
}: {
  watched: ReadonlySet<string>;
  onOpen: (id: string) => void;
}) {
  const { t, titleOf } = useI18n();
  const recent = [...watched]
    .slice(-8)
    .reverse()
    .flatMap((id) => WORK_BY_ID.get(id) ?? []);
  if (recent.length === 0)
    return <p className="text-xs text-muted-foreground">{t.homeRecentNone}</p>;
  return (
    <ol className={cn(ROWS, "gap-y-1")}>
      {recent.map((work) => (
        <li key={work.id} className="w-full shrink-0">
          <button
            type="button"
            onClick={() => onOpen(work.id)}
            className={cn(
              "flex w-full items-center gap-2.5 rounded-item py-1 text-left transition-colors hover:bg-tint/5",
              FOCUS,
            )}
          >
            <span className="relative h-9 w-6 shrink-0 overflow-hidden rounded-item ring-1 ring-marquee/30">
              <Poster work={work} compact />
            </span>
            <span className="min-w-0 flex-1 truncate text-xs">{titleOf(work)}</span>
            <span className="shrink-0 font-mono text-[0.625rem] text-muted-foreground tabular-nums">
              {work.releaseDate.slice(0, 4)}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

// The whole recommended order on one line, phase by phase: a cell per
// work, lit once watched, the next one marked; what's still to come is
// left hollow. A picture only: the strip below is the way in.
function Rail({ index, watched }: { index: number; watched: ReadonlySet<string> }) {
  const { t, titleOf } = useI18n();
  const phases = useMemo(() => {
    const groups: Array<{ phase: number; works: Array<{ work: WorkNode; at: number }> }> = [];
    RECOMMENDED.forEach((work, at) => {
      const phase = work.phase ?? 0;
      const last = groups.at(-1);
      if (last?.phase === phase) last.works.push({ work, at });
      else groups.push({ phase, works: [{ work, at }] });
    });
    return groups;
  }, []);
  const first = new Map<number, number>();
  for (const { phase, works } of phases) if (!first.has(phase)) first.set(phase, works[0].at);
  return (
    <div aria-hidden className="flex gap-1.5">
      {phases.map(({ phase, works }) => (
        <div
          key={`${phase}-${works[0].at}`}
          className="flex min-w-0 flex-col gap-1.5"
          style={{ flexGrow: works.length, flexBasis: 0 }}
        >
          <div className="flex h-4 items-end gap-px">
            {works.map(({ work, at }) => (
              <span
                key={work.id}
                title={titleOf(work)}
                className={cn(
                  "flex-1 rounded-[1px] transition-colors duration-500",
                  at === index
                    ? "h-4 bg-marquee shadow-[0_0_10px_var(--marquee)] hologram-pulse"
                    : watched.has(work.id)
                      ? "h-2.5 bg-marquee/85 shadow-[0_0_5px_var(--marquee)]"
                      : isUpcoming(work)
                        ? "h-2.5 border border-dashed border-tint/20"
                        : "h-2.5 bg-tint/12",
                )}
              />
            ))}
          </div>
          {/* The order goes back and forth between phases: each is named
              where it first comes. */}
          <span className="truncate font-mono text-[0.625rem] text-muted-foreground">
            {phase > 0 && first.get(phase) === works[0].at && (
              <>
                <span className="2xl:hidden">{phase}</span>
                <span className="hidden 2xl:inline">{t.phase(phase)}</span>
              </>
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

// Short themed paths, one line each, with how far through each the
// viewer is; picking one opens it as the card.
function RouteRows({ onPick }: { onPick: (id: string) => void }) {
  const { t, locale } = useI18n();
  const watched = useWatched();
  return (
    <ul className={cn(ROWS, "gap-y-1.5")}>
      {ROUTES.map((route) => {
        // Routes span every kind of work, whatever the map's filters.
        const works = routeWorks(route, WORK_GRAPHS.all);
        const { minutes } = totalRuntime(works);
        const seen = works.filter((w) => watched.has(w.id)).length;
        return (
          <li key={route.id} className="w-full shrink-0">
            <button
              type="button"
              onClick={() => onPick(route.id)}
              className={cn(
                "relative flex w-full items-center gap-2 overflow-hidden rounded-item bg-tint/5 px-2.5 py-1.5 text-left transition-colors hover:bg-tint/9",
                FOCUS,
              )}
            >
              {seen > 0 && (
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-marquee/15">
                  <span
                    className="block h-full bg-marquee shadow-[0_0_6px_var(--marquee)]"
                    style={{ width: `${(seen / works.length) * 100}%` }}
                  />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs">
                  {locale === "ja" ? route.titleJa : route.title}
                </span>
                <span className="block font-mono text-[0.625rem] text-muted-foreground tabular-nums">
                  {seen > 0 ? (
                    <span className="text-marquee">{t.routeWatched(seen, works.length)}</span>
                  ) : (
                    t.routeCount(works.length)
                  )}
                  {minutes > 0 && ` · ${t.duration(minutes)}`}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
