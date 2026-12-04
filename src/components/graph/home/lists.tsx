// Home's pictures in a row: posters for what's coming, what's next and
// what was watched last, and routes as rings of how far through each the
// viewer is.

import { Check } from "lucide-react";
import { useMemo } from "react";

import { ROUTES } from "@/data/routes";
import { isUpcoming, type WorkNode } from "@/data/works";
import { WORK_BY_ID, WORK_GRAPHS } from "@/lib/graph/relations";
import { routeWorks } from "@/lib/graph/watch-order";
import { useI18n } from "@/lib/i18n";
import { comingSoon } from "@/lib/next-up";
import { daysUntil } from "@/lib/release-date";
import { cn } from "@/lib/utils";
import { useWatched } from "@/lib/watched";

import { Poster } from "../poster";
import { FOCUS } from "./shared";

// A poster to pick, its title on hover: marked once watched, faint while
// it's still to come, with a figure over its foot where one says more.
export function PosterTile({
  work,
  seen = false,
  badge,
  className,
  onOpen,
}: {
  work: WorkNode;
  seen?: boolean;
  badge?: string;
  className?: string;
  onOpen: (id: string) => void;
}) {
  const { t, titleOf } = useI18n();
  return (
    <button
      type="button"
      onClick={() => onOpen(work.id)}
      // Whatever shows over it is part of its name.
      aria-label={[titleOf(work), seen && `(${t.watched})`, badge].filter(Boolean).join(" ")}
      title={titleOf(work)}
      className={cn(
        "relative aspect-2/3 shrink-0 overflow-hidden rounded-thumb ring-1 ring-tint/15 transition hover:shadow-[0_0_14px_-3px_var(--marquee)] hover:ring-marquee/60",
        FOCUS,
        className,
      )}
    >
      <Poster work={work} compact />
      {seen && (
        <span className="absolute top-0.5 right-0.5 flex size-3.5 items-center justify-center rounded-full bg-marquee text-background">
          <Check className="size-2.5" strokeWidth={3} aria-hidden />
        </span>
      )}
      {badge && (
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 to-transparent px-1 pt-3 pb-0.5 text-center font-mono text-[0.6875rem] whitespace-nowrap text-marquee tabular-nums">
          {badge}
        </span>
      )}
    </button>
  );
}

// What's coming, soonest first, as posters with how long to wait.
export function Coming({ onOpen }: { onOpen: (id: string) => void }) {
  const { t } = useI18n();
  const works = useMemo(() => comingSoon(4), []);
  return (
    // Below a computer's columns, as wide as a phone's at most, so a tablet's
    // width doesn't blow the posters up.
    <ol className="grid max-w-md grid-cols-4 gap-2 lg:max-w-none">
      {works.map((work) => {
        const days = daysUntil(work);
        return (
          <li key={work.id}>
            <PosterTile
              work={work}
              onOpen={onOpen}
              className="w-full"
              badge={
                days === null
                  ? work.releaseDate.slice(0, 7).replace("-", ".")
                  : days === 0
                    ? t.outToday
                    : t.inDays(days)
              }
            />
          </li>
        );
      })}
    </ol>
  );
}

// The works marked watched last, newest first, as a row of posters.
export function Recent({
  watched,
  onOpen,
}: {
  watched: ReadonlySet<string>;
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const recent = [...watched]
    .slice(-8)
    .reverse()
    .flatMap((id) => WORK_BY_ID.get(id) ?? []);
  if (recent.length === 0)
    return <p className="text-xs text-muted-foreground">{t.homeRecentNone}</p>;
  return (
    <ol className="grid max-w-md grid-cols-8 gap-1 lg:max-w-none">
      {recent.map((work) => (
        <li key={work.id}>
          <PosterTile work={work} onOpen={onOpen} className="w-full" />
        </li>
      ))}
    </ol>
  );
}

// A ring of how far through something the viewer is.
export function Ring({ share, size = 28 }: { share: number; size?: number }) {
  const r = size / 2 - 3;
  const length = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} aria-hidden className="shrink-0 -rotate-90 text-marquee">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeOpacity={0.15}
        strokeWidth={3}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={`${length * share} ${length}`}
        className="drop-shadow-[0_0_4px_currentColor] transition-[stroke-dasharray] duration-700"
      />
    </svg>
  );
}

// Short themed paths, each a ring of how far through it the viewer is and
// its name; picking one opens it as the card.
export function RouteRows({ onPick }: { onPick: (id: string) => void }) {
  const { t, locale } = useI18n();
  const watched = useWatched();
  return (
    <ul className="grid grid-cols-2 gap-1.5">
      {ROUTES.map((route) => {
        // Routes span every kind of work, whatever the map's filters.
        const works = routeWorks(route, WORK_GRAPHS.all).filter((w) => !isUpcoming(w));
        const seen = works.filter((w) => watched.has(w.id)).length;
        const title = locale === "ja" ? route.titleJa : route.title;
        return (
          <li key={route.id} className="min-w-0">
            <button
              type="button"
              onClick={() => onPick(route.id)}
              aria-label={`${title}: ${t.routeWatched(seen, works.length)}`}
              className={cn(
                "flex w-full items-center gap-2 rounded-item bg-tint/5 p-1.5 text-left transition-colors hover:bg-tint/9",
                FOCUS,
              )}
            >
              <Ring share={works.length > 0 ? seen / works.length : 0} />
              <span aria-hidden className="line-clamp-2 min-w-0 flex-1 text-[0.6875rem]/tight">
                {title}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
