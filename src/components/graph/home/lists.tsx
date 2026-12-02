// Home's short lists: what's coming, who's in the next work, what was
// watched last, and routes.

import { ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { ROUTES } from "@/data/routes";
import { type WorkNode } from "@/data/works";
import { charactersIn } from "@/lib/characters";
import { WORK_BY_ID, WORK_GRAPHS } from "@/lib/graph/relations";
import { routeWorks } from "@/lib/graph/watch-order";
import { useI18n } from "@/lib/i18n";
import { comingSoon } from "@/lib/next-up";
import { daysUntil, formatRelease } from "@/lib/release-date";
import { totalRuntime } from "@/lib/runtime";
import { cn } from "@/lib/utils";
import { useWatched } from "@/lib/watched";

import { Portrait } from "../portrait";
import { Poster } from "../poster";
import { FOCUS } from "./shared";
import { ROWS } from "./shared";

// What's coming, soonest first, each with how long to wait; the soonest's
// countdown large.
export function Coming({ onOpen }: { onOpen: (id: string) => void }) {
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
export function Cast({
  work,
  onOpen,
}: {
  work: WorkNode | undefined;
  onOpen: (id: string) => void;
}) {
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

// The works marked watched last, newest first.
export function Recent({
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

// Short themed paths, one line each, with how far through each the
// viewer is; picking one opens it as the card.
export function RouteRows({ onPick }: { onPick: (id: string) => void }) {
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
