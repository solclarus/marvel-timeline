// What to watch next on home: the next work in the recommended order, open,
// and the few after it as posters.

import { CheckCheck, ChevronRight, Eye, GitFork, GitMerge } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { FRANCHISE_META, isUpcoming, type WorkNode } from "@/data/works";
import { charactersIn } from "@/lib/characters";
import { WORK_BY_ID, WORK_GRAPHS } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { RECOMMENDED } from "@/lib/next-up";
import { runtimeOf } from "@/lib/runtime";
import { cn } from "@/lib/utils";
import { toggleWatched, useWatched } from "@/lib/watched";

import { Portrait } from "../portrait";
import { Poster } from "../poster";
import { PosterTile } from "./lists";
import { FOCUS } from "./shared";

// The next work, open: what it is, what it builds on (ticked once
// watched), how much it leads into, who's in it, and the two things to do.
// The one framed thing on the page.
export function NextWork({
  work,
  onOpen,
  onOpenCharacter,
}: {
  work: WorkNode;
  onOpen: (id: string) => void;
  onOpenCharacter: (id: string) => void;
}) {
  const { t, titleOf, franchiseLabel, locale } = useI18n();
  const cast = useMemo(
    () =>
      charactersIn(work.id)
        .filter((c) => c.appearance === "main")
        .slice(0, 7),
    [work.id],
  );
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
        {/* Its ties, as pictures: what it builds on (ticked once watched),
            how many it leads into, and who's in it. */}
        <div className="flex min-w-0 items-center gap-2">
          <span
            title={t.homeBuildsOn}
            className="flex shrink-0 items-center gap-1 text-muted-foreground"
          >
            <GitMerge className="size-3.5" aria-label={t.homeBuildsOn} />
            {buildsOn.length === 0 && <span className="text-[0.6875rem]">{t.homeNoPrereq}</span>}
          </span>
          {buildsOn.length > 0 && (
            <ul className="flex min-w-0 gap-1 overflow-hidden">
              {buildsOn.map((parent) => (
                <li key={parent.id} className="shrink-0">
                  <PosterTile
                    work={parent}
                    seen={watched.has(parent.id)}
                    onOpen={onOpen}
                    className="w-6"
                  />
                </li>
              ))}
            </ul>
          )}
          {leadsTo > 0 && (
            <span
              title={t.homeLeadsTo(leadsTo)}
              className="flex shrink-0 items-center gap-1 text-[0.6875rem] text-muted-foreground tabular-nums"
            >
              <GitFork className="size-3.5 rotate-180" aria-hidden />
              {t.homeLeadsShort(leadsTo)}
            </span>
          )}
          {cast.length > 0 && (
            <ul aria-label={t.homeCast} className="ml-auto flex shrink-0 -space-x-1.5">
              {cast.map(({ character }) => {
                const name = locale === "ja" ? character.nameJa : character.name;
                return (
                  <li key={character.id}>
                    <button
                      type="button"
                      onClick={() => onOpenCharacter(character.id)}
                      aria-label={name}
                      title={name}
                      className={cn(
                        "rounded-full transition-transform hover:z-10 hover:scale-110",
                        FOCUS,
                      )}
                    >
                      <Portrait character={character} className="size-6 border" />
                    </button>
                  </li>
                );
              })}
            </ul>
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
export function CaughtUp() {
  const { t } = useI18n();
  return (
    <p className="flex items-center gap-2 rounded-item bg-marquee/6 p-3 text-sm ring-1 ring-marquee/35">
      <CheckCheck className="size-4 shrink-0 text-marquee" aria-hidden />
      {t.homeCaughtUp}
    </p>
  );
}

// The few after the next one, as posters numbered by their place in the
// order (1, 2, 3…, as the scale across the top counts).
export function UpNext({
  index,
  watched,
  onOpen,
}: {
  index: number;
  watched: ReadonlySet<string>;
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const works = RECOMMENDED.slice(index + 1, index + 7);
  if (works.length === 0) return null;
  return (
    <ol aria-label={t.homeThen} className="grid max-w-md grid-cols-6 gap-1.5 lg:max-w-none">
      {works.map((work, i) => (
        <li key={work.id} className="flex flex-col items-center gap-1">
          <PosterTile
            work={work}
            seen={watched.has(work.id)}
            onOpen={onOpen}
            className={cn("w-full", isUpcoming(work) && "opacity-50")}
          />
          <span className="font-mono text-[0.6875rem] text-muted-foreground tabular-nums">
            {/* Its place in the order, counted as the scale above counts:
                the data's own numbers leave room between, as 32.5. */}
            {String(index + 2 + i).padStart(2, "0")}
          </span>
        </li>
      ))}
    </ol>
  );
}
