import { ListFilter } from "lucide-react";

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/lib/i18n";
import { useNodeArt } from "@/lib/node-art";
import { useOverlay } from "@/lib/overlay";
import { cn } from "@/lib/utils";

import { FilterDot, FilterSection, PILL_CLASS, Segmented } from "./filter-controls";
import {
  ARTS,
  hasOrder,
  isFiltered,
  ORDERS,
  showsWorks,
  showView,
  viewOf,
  VIEWS,
  type ViewControlsProps,
} from "./views";

// The View panel's controls (see views.ts) laid out along the top, for the
// widest screens: what to look at, then, only where they bear, the list's
// order, how works are drawn, and the filters, which open from a button of
// their own.
export function ViewToolbar({
  mode,
  onModeChange,
  display,
  onDisplayChange,
  media,
  onMediaChange,
  grouping,
  onVisibleChange,
  onGroupByChange,
}: ViewControlsProps) {
  const { t } = useI18n();
  const view = viewOf(display, mode);
  const [art, setArt] = useNodeArt();
  const [open, setOpen] = useOverlay("view");
  const filtered = isFiltered(media, grouping);

  return (
    <div className="flex items-center gap-2">
      <Segmented
        inline
        label={t.displayLabel}
        value={view}
        onChange={(next) => showView(next, onDisplayChange, onModeChange)}
        options={VIEWS.map((v) => ({ ...v, label: t[v.label] }))}
      />
      {hasOrder(view) && (
        <Segmented
          inline
          compact
          label={t.orderLabel}
          value={mode}
          onChange={onModeChange}
          options={ORDERS.map((o) => ({ ...o, label: t[o.label] }))}
        />
      )}
      {showsWorks(view) && (
        <>
          <Segmented
            inline
            compact
            label={t.nodeArt}
            value={art}
            onChange={setArt}
            options={ARTS.map((a) => ({ ...a, label: t[a.label] }))}
          />
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              aria-label={filtered ? `${t.filterSection} (${t.filtered})` : t.filterSection}
              className={cn(
                PILL_CLASS,
                "relative bg-black/7 hover:bg-black/10 dark:bg-black/30",
                filtered && "text-foreground",
              )}
            >
              <ListFilter className="size-3.5" />
              {t.filterSection}
              {filtered && <FilterDot />}
            </PopoverTrigger>
            <PopoverContent
              side="bottom"
              align="end"
              sideOffset={12}
              className="flex max-h-[min(80dvh,40rem)] w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto overscroll-contain bg-card/95 backdrop-blur-md"
            >
              <FilterSection
                media={media}
                onMediaChange={onMediaChange}
                grouping={grouping}
                onVisibleChange={onVisibleChange}
                onGroupByChange={onGroupByChange}
              />
            </PopoverContent>
          </Popover>
        </>
      )}
    </div>
  );
}
