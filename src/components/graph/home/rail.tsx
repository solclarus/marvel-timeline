// The recommended order as one scale across the top of home.

import { useMemo } from "react";

import { isUpcoming, type WorkNode } from "@/data/works";
import { useI18n } from "@/lib/i18n";
import { RECOMMENDED } from "@/lib/next-up";
import { cn } from "@/lib/utils";

// The whole recommended order on one line, phase by phase: a cell per
// work, lit once watched, the next one marked; what's still to come is
// left hollow. A picture only: the strip below is the way in.
export function Rail({ index, watched }: { index: number; watched: ReadonlySet<string> }) {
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
          <span className="truncate font-mono text-[0.6875rem] text-muted-foreground">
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
