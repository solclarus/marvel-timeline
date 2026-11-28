import { Check, Eye, Share } from "lucide-react";
import { useEffect, useState } from "react";

import { isUpcoming, type WorkNode } from "@/data/works";
import { useI18n } from "@/lib/i18n";
import type { Progress } from "@/lib/progress";
import { setWatched, toggleWatched, useWatched } from "@/lib/watched";

export const ICON_BUTTON =
  "rounded-full p-1 text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none";

// Shares the viewer's progress: a line saying how much they've watched,
// with the site's address. Phones open the share sheet; elsewhere it's
// copied.
export function ShareProgress({ progress }: { progress: Progress }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    const { works, minutes } = progress;
    const percent = works.total > 0 ? Math.round((works.watched / works.total) * 100) : 0;
    const text = t.progressShareText(
      works.watched,
      works.total,
      percent,
      t.duration(minutes.watched),
    );
    const url = new URL(location.pathname, location.origin).href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      // Dismissing the sheet rejects; nothing to do then.
      await navigator.share({ text, url }).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(`${text} ${url}`);
    setCopied(true);
  };

  return (
    <>
      <button type="button" onClick={share} className={ICON_BUTTON} aria-label={t.shareProgress}>
        {copied ? <Check className="size-4 text-marquee" /> : <Share className="size-4" />}
      </button>
      <output className="sr-only">{copied ? t.copied : ""}</output>
    </>
  );
}

// Marks the card's work as watched, or not: an eye alone, gold when on.
export function WatchedToggle({ work }: { work: WorkNode }) {
  const { t, titleOf } = useI18n();
  const watched = useWatched().has(work.id);
  return (
    <button
      type="button"
      onClick={() => toggleWatched(work.id)}
      aria-pressed={watched}
      aria-label={t.markWatched(titleOf(work))}
      title={t.watched}
      className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-tint/15 bg-tint/5 text-muted-foreground transition-colors hover:border-tint/25 hover:bg-tint/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none aria-pressed:border-marquee aria-pressed:bg-marquee aria-pressed:text-background"
    >
      <Eye className="size-4" strokeWidth={watched ? 2.5 : 2} aria-hidden />
    </button>
  );
}

// Marks a whole list watched, or (once it all is) unmarks it. Only what's
// out counts: a work still to come can't have been watched.
export function BulkWatched({ works }: { works: WorkNode[] }) {
  const { t } = useI18n();
  const watched = useWatched();
  const ids = works.filter((w) => !isUpcoming(w)).map((w) => w.id);
  if (ids.length === 0) return null;
  const all = ids.every((id) => watched.has(id));
  const text = all ? t.unmarkAll : t.markAll;
  return (
    <button
      type="button"
      onClick={() => setWatched(ids, !all)}
      className="shrink-0 rounded-full px-2 py-0.5 text-xs font-normal whitespace-nowrap text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none"
    >
      {text}
    </button>
  );
}
