import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import {
  CalendarDays,
  Earth,
  History,
  Image,
  Library,
  ListFilter,
  Route,
  Type,
} from "lucide-react";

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

import { GroupChips, MediaToggles, PILL_CLASS, Section, Segmented } from "./filter-controls";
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
}

const ORDERS: Array<{ value: ViewMode; label: keyof Messages; icon: typeof Route }> = [
  { value: "recommended", label: "modeRecommended", icon: Route },
  { value: "release", label: "modeRelease", icon: CalendarDays },
  { value: "chronology", label: "modeChronology", icon: History },
];

// A row of switches, the current one filled.
function Switches<T extends string>({
  label,
  value,
  options,
  onChange,
  compact = false,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string; icon: typeof Route }>;
  onChange: (value: T) => void;
  // Icons alone, but on the widest screens; the name shows on hover.
  compact?: boolean;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      value={[value]}
      // Pressing the current choice again would leave none; ignore it.
      onValueChange={(next: T[]) => next[0] && onChange(next[0])}
      className="flex gap-0.5 rounded-full bg-black/7 p-0.5 dark:bg-black/30"
    >
      {options.map(({ value: option, label: optionLabel, icon: Icon }) => (
        <Toggle
          key={option}
          value={option}
          // A shade darker than the panel's pills: these sit on the bar's
          // own wash, where muted text falls short of 4.5:1.
          className={cn(PILL_CLASS, "text-foreground/70")}
          title={optionLabel}
        >
          <Icon className="size-3.5" />
          <span className={cn(compact && "sr-only 2xl:not-sr-only")}>{optionLabel}</span>
        </Toggle>
      ))}
    </ToggleGroup>
  );
}

// The View panel's controls laid out along the top, for wide screens:
// what to look at, then, only where they bear, the list's order, how
// works are drawn, and the filters, which open from a button of their own.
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
}: Props) {
  const { t } = useI18n();
  const view = viewOf(display, mode);
  const label = (key: keyof Messages) => t[key] as string;
  const [art, setArt] = useNodeArt();
  const [open, setOpen] = useOverlay("view");
  const filtered =
    media.length < MEDIA.length || grouping.visible.size < GROUPS[grouping.by].length;
  const works = view !== "characters";

  return (
    <div className="flex items-center gap-2">
      <Switches<View>
        label={t.displayLabel}
        value={view}
        onChange={(next) => showView(next, onDisplayChange, onModeChange)}
        options={VIEWS.map((v) => ({ value: v.value, label: label(v.label), icon: v.icon }))}
      />
      {view === "list" && (
        <Switches<ViewMode>
          compact
          label={t.orderLabel}
          value={mode}
          onChange={onModeChange}
          options={ORDERS.map((o) => ({ value: o.value, label: label(o.label), icon: o.icon }))}
        />
      )}
      {works && (
        <Switches<NodeArt>
          compact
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
            {filtered && (
              <span className="absolute top-0.5 right-0.5 size-2 rounded-full bg-marquee ring-2 ring-card" />
            )}
          </PopoverTrigger>
          <PopoverContent
            side="bottom"
            align="end"
            sideOffset={12}
            className="flex max-h-[min(80dvh,40rem)] w-[min(24rem,calc(100vw-2rem))] flex-col gap-3 overflow-y-auto overscroll-contain bg-card/95 backdrop-blur-md"
          >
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
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
