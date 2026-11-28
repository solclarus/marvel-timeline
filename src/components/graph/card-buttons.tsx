import { Check, Copy, Download, Eye, Image as ImageIcon, Share } from "lucide-react";
import { useEffect, useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { isUpcoming, type WorkNode } from "@/data/works";
import { useI18n } from "@/lib/i18n";
import { useOverlay } from "@/lib/overlay";
import type { Progress } from "@/lib/progress";
import { progressImage } from "@/lib/progress-image";
import { setWatched, toggleWatched, useWatched } from "@/lib/watched";

export const ICON_BUTTON =
  "rounded-full p-1 text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none";

// Shares the viewer's progress as a picture (see progress-image.ts) with a
// line of text and the site's address. Phones hand both to the share sheet;
// elsewhere a preview opens to save or copy them.
export function ShareProgress({ progress }: { progress: Progress }) {
  const { t } = useI18n();
  const [open, setOpen] = useOverlay("share");
  const [image, setImage] = useState<{ blob: Blob; url: string } | null>(null);
  const [copied, setCopied] = useState<"image" | "text" | null>(null);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  // The preview's object URL lives as long as the preview.
  useEffect(() => {
    if (!image) return;
    return () => URL.revokeObjectURL(image.url);
  }, [image]);

  const { works, minutes } = progress;
  const percent = works.total > 0 ? Math.round((works.watched / works.total) * 100) : 0;
  const site = new URL(location.pathname, location.origin).href;
  const text = t.progressShareText(
    works.watched,
    works.total,
    percent,
    t.duration(minutes.watched),
  );

  const share = async () => {
    const blob = await progressImage(progress, t, site);
    const file = new File([blob], "marvel-timeline.png", { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      // Dismissing the sheet rejects; nothing to do then.
      await navigator.share({ files: [file], text, url: site }).catch(() => {});
      return;
    }
    setImage({ blob, url: URL.createObjectURL(blob) });
    setOpen(true);
  };

  const copyImage = async () => {
    if (!image) return;
    await navigator.clipboard.write([new ClipboardItem({ "image/png": image.blob })]);
    setCopied("image");
  };
  const copyText = async () => {
    await navigator.clipboard.writeText(`${text} ${site}`);
    setCopied("text");
  };

  const action =
    "inline-flex h-9 items-center gap-1.5 rounded-full border border-tint/10 bg-tint/5 px-3.5 text-sm transition-colors hover:bg-tint/10 focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none";
  return (
    <>
      <button type="button" onClick={share} className={ICON_BUTTON} aria-label={t.shareProgress}>
        <Share className="size-4" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent closeLabel={t.close} className="max-w-2xl">
          <DialogTitle>{t.shareProgress}</DialogTitle>
          {image && (
            <img
              src={image.url}
              alt={text}
              className="mt-4 aspect-1200/630 w-full rounded-item ring-1 ring-tint/10"
            />
          )}
          <p className="mt-3 text-sm text-muted-foreground">{text}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={image?.url} download="marvel-timeline.png" className={action}>
              <Download className="size-4" aria-hidden />
              {t.saveImage}
            </a>
            <button type="button" onClick={copyImage} className={action}>
              {copied === "image" ? (
                <Check className="size-4 text-marquee" aria-hidden />
              ) : (
                <ImageIcon className="size-4" aria-hidden />
              )}
              {t.copyImage}
            </button>
            <button type="button" onClick={copyText} className={action}>
              {copied === "text" ? (
                <Check className="size-4 text-marquee" aria-hidden />
              ) : (
                <Copy className="size-4" aria-hidden />
              )}
              {t.copyText}
            </button>
          </div>
          <output className="sr-only">{copied ? t.copied : ""}</output>
        </DialogContent>
      </Dialog>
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
