import { CalendarDays, History, Image, Route, Type } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ViewMode } from "@/lib/graph/layout";
import type { NodeArt } from "@/lib/graph/metrics";
import { useI18n, type Messages } from "@/lib/i18n";
import { useNodeArt } from "@/lib/node-art";
import { useOverlay } from "@/lib/overlay";
import type { Display } from "@/lib/url-state";

import { fabMenuClass } from "./fab";
import { showView, viewOf, VIEWS, type View } from "./views";

const MODES: Array<{ value: ViewMode; label: keyof Messages; icon: typeof Route }> = [
  { value: "recommended", label: "modeRecommended", icon: Route },
  { value: "release", label: "modeRelease", icon: CalendarDays },
  { value: "chronology", label: "modeChronology", icon: History },
];

const ARTS: Array<{ value: NodeArt; label: keyof Messages; icon: typeof Route }> = [
  { value: "poster", label: "artPoster", icon: Image },
  { value: "logo", label: "artLogo", icon: Type },
];

interface Props {
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  display: Display;
  onDisplayChange: (display: Display) => void;
  // Where the menu opens: above the bottom bar, or left of the side one.
  side: "top" | "left";
}

// What's shown, in one choice (see VIEWS), and only what bears on it: how
// works are drawn, for the works; the order, for the list. One menu, so
// the bar keeps a single button.
export function ViewMenu({ mode, onModeChange, display, onDisplayChange, side }: Props) {
  const { t } = useI18n();
  const view = viewOf(display, mode);
  const shown = VIEWS.find((v) => v.value === view)!;
  const label = (key: keyof Messages) => t[key] as string;
  const [art, setArt] = useNodeArt();
  const [open, setOpen] = useOverlay("view");
  const choose = (next: View) => showView(next, onDisplayChange, onModeChange);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon" />}
        aria-label={t.viewLabel(label(shown.label))}
        title={label(shown.label)}
      >
        <shown.icon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side={side}
        align={side === "top" ? "center" : "start"}
        sideOffset={14}
        className={fabMenuClass}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t.displayLabel}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={view} onValueChange={(value: View) => choose(value)}>
            {VIEWS.map((v) => (
              <DropdownMenuRadioItem key={v.value} value={v.value} closeOnClick className="text-xs">
                <v.icon className="size-4" />
                {label(v.label)}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {view === "list" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t.orderLabel}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={mode}
                onValueChange={(value: ViewMode) => onModeChange(value)}
              >
                {MODES.map((m) => (
                  <DropdownMenuRadioItem
                    key={m.value}
                    value={m.value}
                    closeOnClick
                    className="text-xs"
                  >
                    <m.icon className="size-4" />
                    {label(m.label)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </>
        )}
        {view !== "characters" && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>{t.nodeArt}</DropdownMenuLabel>
              <DropdownMenuRadioGroup value={art} onValueChange={(value: NodeArt) => setArt(value)}>
                {ARTS.map((a) => (
                  <DropdownMenuRadioItem
                    key={a.value}
                    value={a.value}
                    closeOnClick
                    className="text-xs"
                  >
                    <a.icon className="size-4" />
                    {label(a.label)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
