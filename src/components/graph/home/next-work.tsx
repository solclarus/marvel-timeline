// What to watch next on home: the next work in the recommended order, open,
// and the few after it.

import { Check, CheckCheck, ChevronRight, Eye, GitFork } from "lucide-react";
import { useEffect, useState } from "react";

import { FRANCHISE_META, isUpcoming, type WorkNode } from "@/data/works";
import { WORK_BY_ID, WORK_GRAPHS } from "@/lib/graph/relations";
import { useI18n } from "@/lib/i18n";
import { RECOMMENDED } from "@/lib/next-up";
import { runtimeOf } from "@/lib/runtime";
import { cn } from "@/lib/utils";
import { toggleWatched, useWatched } from "@/lib/watched";

import { Poster } from "../poster";
import { FOCUS } from "./shared";
import { ROWS } from "./shared";

// The next work, open: what it is, what it builds on (ticked once
// watched), how much it leads into, and the two things to do. The one
// framed thing on the page.
export function NextWork({ work, onOpen }: { work: WorkNode; onOpen: (id: string) => void }) {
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
export function CaughtUp() {
  const { t } = useI18n();
  return (
    <p className="flex items-center gap-2 rounded-item bg-marquee/6 p-3 text-sm ring-1 ring-marquee/35">
      <CheckCheck className="size-4 shrink-0 text-marquee" aria-hidden />
      {t.homeCaughtUp}
    </p>
  );
}

// The few after the next one, numbered by their place in the order.
export function UpNext({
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
