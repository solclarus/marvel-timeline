import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/lib/i18n";
import { useNodeArt } from "@/lib/node-art";
import { useOverlay } from "@/lib/overlay";
import { cn } from "@/lib/utils";

import { FilterDot, FilterSection, PILL_CLASS, SectionLabel, Segmented } from "./filter-controls";
import {
  ARTS,
  hasOrder,
  isFiltered,
  ORDERS,
  showsWorks,
  showView,
  viewOf,
  VIEWS,
  type View,
  type ViewControlsProps,
} from "./views";

// Everything about what's shown, in one panel (see views.ts): what to look
// at, then only what bears on it. The bar keeps a single button, marked
// when a filter is on; on the widest screens ViewToolbar lays the same out
// along the top instead.
export function ViewMenu({
  mode,
  onModeChange,
  display,
  onDisplayChange,
  media,
  onMediaChange,
  grouping,
  onVisibleChange,
  onGroupByChange,
  side,
}: ViewControlsProps & {
  // Where the panel opens: above the bottom bar, or left of the side one.
  side: "top" | "left";
}) {
  const { t } = useI18n();
  const view = viewOf(display, mode);
  const shown = VIEWS.find((v) => v.value === view)!;
  const [art, setArt] = useNodeArt();
  const [open, setOpen] = useOverlay("view");
  const filtered = isFiltered(media, grouping);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon" className="relative" />}
        aria-label={`${t.viewLabel(t[shown.label])}${filtered ? ` (${t.filtered})` : ""}`}
        title={t[shown.label]}
      >
        <shown.icon className="size-4" />
        {filtered && <FilterDot />}
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={side === "top" ? "center" : "start"}
        sideOffset={14}
        className="flex max-h-[min(80dvh,42rem)] w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto overscroll-contain bg-card/95 backdrop-blur-md"
      >
        <div className="flex flex-col gap-1.5">
          <SectionLabel>{t.displayLabel}</SectionLabel>
          <ToggleGroup
            aria-label={t.displayLabel}
            value={[view]}
            // Pressing the current choice again would leave none; ignore it.
            onValueChange={(next: View[]) =>
              next[0] && showView(next[0], onDisplayChange, onModeChange)
            }
            className="grid grid-cols-3 gap-1"
          >
            {VIEWS.map(({ value, label, icon: Icon }) => (
              <Toggle
                key={value}
                value={value}
                className={cn(
                  PILL_CLASS,
                  "min-h-14 flex-col gap-1 rounded-item bg-tint/4 px-1.5 text-center whitespace-normal data-pressed:ring-1 data-pressed:ring-marquee/40",
                )}
              >
                <Icon className="size-4" />
                {t[label]}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>
        {hasOrder(view) && (
          <Segmented
            label={t.orderLabel}
            value={mode}
            onChange={onModeChange}
            options={ORDERS.map((o) => ({ ...o, label: t[o.label] }))}
          />
        )}
        {showsWorks(view) && (
          <>
            <Segmented
              label={t.nodeArt}
              value={art}
              onChange={setArt}
              options={ARTS.map((a) => ({ ...a, label: t[a.label] }))}
            />
            <SectionLabel>{t.filterSection}</SectionLabel>
            <FilterSection
              media={media}
              onMediaChange={onMediaChange}
              grouping={grouping}
              onVisibleChange={onVisibleChange}
              onGroupByChange={onGroupByChange}
            />
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
