import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { CalendarDays, Earth, History, Image, Library, Route, Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { MEDIA } from "@/data/works";
import { GROUPS, type GroupBy, type Grouping } from "@/lib/graph/groups";
import type { ViewMode } from "@/lib/graph/layout";
import type { NodeArt } from "@/lib/graph/metrics";
import type { MediaFilter } from "@/lib/graph/relations";
import { useI18n, type Messages } from "@/lib/i18n";
import { useNodeArt } from "@/lib/node-art";
import { useOverlay } from "@/lib/overlay";
import type { Display } from "@/lib/url-state";
import { cn } from "@/lib/utils";

import {
  GroupChips,
  MediaToggles,
  PILL_CLASS,
  Section,
  SectionLabel,
  Segmented,
} from "./filter-controls";
import { showView, viewOf, VIEWS, type View } from "./views";

interface Props {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  display: Display;
  onDisplayChange: (display: Display) => void;
  media: MediaFilter;
  onMediaChange: (media: MediaFilter) => void;
  grouping: Grouping;
  onVisibleChange: (visible: Set<string>) => void;
  onGroupByChange: (by: GroupBy) => void;
  // Where the panel opens: above the bottom bar, or left of the side one.
  side: "top" | "left";
}

const ORDERS: Array<{ value: ViewMode; label: keyof Messages; icon: typeof Route }> = [
  { value: "recommended", label: "modeRecommended", icon: Route },
  { value: "release", label: "modeRelease", icon: CalendarDays },
  { value: "chronology", label: "modeChronology", icon: History },
];

// Everything about what's shown, in one panel: what to look at (see
// VIEWS), then only what bears on it: the list's order, how works are
// drawn, and the filters, for the works. The bar keeps a single button,
// marked when a filter is on.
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
}: Props) {
  const { t } = useI18n();
  const view = viewOf(display, mode);
  const shown = VIEWS.find((v) => v.value === view)!;
  const label = (key: keyof Messages) => t[key] as string;
  const [art, setArt] = useNodeArt();
  const [open, setOpen] = useOverlay("view");
  const filtered =
    media.length < MEDIA.length || grouping.visible.size < GROUPS[grouping.by].length;
  const works = view !== "characters";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="ghost" size="icon" className="relative" />}
        aria-label={`${t.viewLabel(label(shown.label))}${filtered ? ` (${t.filtered})` : ""}`}
        title={label(shown.label)}
      >
        <shown.icon className="size-4" />
        {filtered && (
          <span className="absolute top-0.5 right-0.5 size-2 rounded-full bg-marquee ring-2 ring-card" />
        )}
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
            {VIEWS.map(({ value, label: key, icon: Icon }) => (
              <Toggle
                key={value}
                value={value}
                className={cn(
                  PILL_CLASS,
                  "min-h-14 flex-col gap-1 rounded-item bg-tint/4 px-1.5 text-center whitespace-normal data-pressed:ring-1 data-pressed:ring-marquee/40",
                )}
              >
                <Icon className="size-4" />
                {label(key)}
              </Toggle>
            ))}
          </ToggleGroup>
        </div>
        {view === "list" && (
          <Segmented<ViewMode>
            label={t.orderLabel}
            value={mode}
            onChange={onModeChange}
            options={ORDERS.map((o) => ({ value: o.value, label: label(o.label), icon: o.icon }))}
          />
        )}
        {works && (
          <Segmented<NodeArt>
            label={t.nodeArt}
            value={art}
            onChange={setArt}
            options={[
              { value: "poster", label: t.artPoster, icon: Image },
              { value: "logo", label: t.artLogo, icon: Type },
            ]}
          />
        )}
        {works && (
          <>
            <SectionLabel>{t.filterSection}</SectionLabel>
            <Section>
              <MediaToggles media={media} onChange={onMediaChange} />
              <Segmented<GroupBy>
                label={t.groupBy}
                value={grouping.by}
                onChange={onGroupByChange}
                options={[
                  { value: "franchise", label: t.franchise, icon: Library },
                  { value: "earth", label: t.earth, icon: Earth },
                ]}
              />
              <GroupChips grouping={grouping} onVisibleChange={onVisibleChange} />
            </Section>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}
