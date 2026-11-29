import {
  ChartColumnBig,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Cog,
  Earth,
  Ellipsis,
  Info,
  Moon,
  Sun,
} from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { EdgeKind } from "@/data/works";
import { LOCALE_NAMES, LOCALES, useI18n, type Locale, type Messages } from "@/lib/i18n";
import { useOverlay } from "@/lib/overlay";
import { useTheme, type Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { Section, SectionLabel, Segmented } from "./filter-controls";
import { EDGE_STYLE } from "./graph-edges";
import { RouteList } from "./progress-card";
import { VIEWS } from "./views";

interface Props {
  onAbout: () => void;
  onProgressOpen: () => void;
  onRouteOpen: (id: string) => void;
  // Where the panel opens: above the bottom bar, or left of the side one.
  side: "top" | "left";
}

type MessageKey = { [K in keyof Messages]: Messages[K] extends string ? K : never }[keyof Messages];

// What each of the map's line styles means.
const EDGE_LEGEND: Array<{ style: EdgeKind; label: MessageKey; detail?: MessageKey }> = [
  { style: "prerequisite", label: "linePrerequisite", detail: "linePrerequisiteDetail" },
  { style: "reference", label: "lineReference", detail: "lineReferenceDetail" },
];

function LineSample({ style }: { style: EdgeKind }) {
  const { stroke, width, dash } = EDGE_STYLE[style];
  return (
    <svg width="24" height="8" aria-hidden className="shrink-0">
      <line
        x1="1"
        y1="4"
        x2="23"
        y2="4"
        stroke={stroke}
        strokeWidth={width * 0.6}
        strokeDasharray={dash ? "3 3" : undefined}
        strokeLinecap="round"
      />
    </svg>
  );
}

type Page = "menu" | "help" | "settings";

// The bar's last button: a short menu. Watching opens the viewer's own
// card; how to use the app (the views, what the lines mean, routes to try,
// tips) and its settings (language, theme) open as pages in the same panel,
// so the map stays in view (‹ goes back); About opens a dialog. What's shown
// and the filters live in the View panel.
export function SettingsMenu({ onAbout, onProgressOpen, onRouteOpen, side }: Props) {
  const { t, locale, setLocale } = useI18n();
  const [open, setOpen] = useOverlay("menu");
  const [page, setPage] = useState<Page>("menu");
  const [theme, setTheme] = useTheme();
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setPage("menu");
      }}
    >
      <PopoverTrigger
        render={<Button variant="ghost" size="icon" className="relative" aria-label={t.menu} />}
      >
        <Ellipsis className="size-4" />
      </PopoverTrigger>
      <PopoverContent
        side={side}
        align={side === "top" ? "end" : "start"}
        sideOffset={14}
        className={cn(
          "flex flex-col gap-1.5 bg-card/95 backdrop-blur-md",
          page === "menu" ? "w-56 p-1.5" : "w-[min(22rem,calc(100vw-2rem))]",
        )}
      >
        {page === "menu" && (
          <nav aria-label={t.menu} className="flex flex-col gap-1 py-0.5">
            <MenuGroup label={t.menuWatching}>
              <MenuLink
                icon={ChartColumnBig}
                label={t.progress}
                onClick={() => {
                  setOpen(false);
                  onProgressOpen();
                }}
              />
            </MenuGroup>
            <MenuGroup label={t.menuApp}>
              <MenuLink icon={CircleHelp} label={t.howToUse} more onClick={() => setPage("help")} />
              <MenuLink
                icon={Cog}
                label={t.menuSettings}
                more
                onClick={() => setPage("settings")}
              />
              <MenuLink
                icon={Info}
                label={t.about}
                onClick={() => {
                  setOpen(false);
                  onAbout();
                }}
              />
            </MenuGroup>
          </nav>
        )}
        {page === "help" && (
          <>
            <PageHeader title={t.howToUse} onBack={() => setPage("menu")} />
            <div className="-mx-1 flex max-h-[min(70dvh,34rem)] flex-col gap-3 overflow-y-auto overscroll-contain px-1">
              <SectionLabel>{t.howViews}</SectionLabel>
              <Section>
                {VIEWS.map(({ value, label, icon: Icon }) => (
                  <div key={value} className="flex items-start gap-2 text-xs">
                    <Icon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                    <span>
                      <span className="font-medium">{t[label] as string}</span>
                      <span className="text-muted-foreground"> · {t.howViewHints[value]}</span>
                    </span>
                  </div>
                ))}
              </Section>
              <SectionLabel>{t.linesPage}</SectionLabel>
              <Section>
                {EDGE_LEGEND.map(({ style, label, detail }) => (
                  <div key={style} className="flex items-start gap-2 text-xs">
                    <span className="flex h-4 items-center">
                      <LineSample style={style} />
                    </span>
                    <span>
                      {t[label]}
                      {detail && <span className="text-muted-foreground"> · {t[detail]}</span>}
                    </span>
                  </div>
                ))}
              </Section>
              <SectionLabel>{t.howRoutes}</SectionLabel>
              <RouteList
                onPick={(id) => {
                  setOpen(false);
                  onRouteOpen(id);
                }}
              />
              <SectionLabel>{t.howTips}</SectionLabel>
              <Section>
                <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs">
                  {t.howTipList.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </Section>
            </div>
          </>
        )}
        {page === "settings" && (
          <>
            <PageHeader title={t.menuSettings} onBack={() => setPage("menu")} />
            <Section>
              <Segmented<Locale>
                label={t.language}
                value={locale}
                onChange={setLocale}
                options={LOCALES.map((option) => ({
                  value: option,
                  label: LOCALE_NAMES[option],
                  lang: option,
                }))}
              />
              <Segmented<Theme>
                label={t.theme}
                value={theme}
                onChange={setTheme}
                options={[
                  { value: "light", label: t.themeLight, icon: Sun },
                  { value: "dark", label: t.themeDark, icon: Moon },
                ]}
              />
            </Section>
          </>
        )}
      </PopoverContent>
    </Popover>
  );
}

// A titled run of menu rows.
function MenuGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <span className="px-2 pt-1 pb-0.5 text-xs text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

// One row of the menu: where it leads, a dot when it's on (a filter), and ›
// when it opens a page of its own.
function MenuLink({
  icon: Icon,
  label,
  note,
  more = false,
  onClick,
}: {
  icon: typeof Earth;
  label: string;
  note?: string;
  more?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 rounded-item px-2 py-1.5 text-left text-sm transition-colors hover:bg-tint/8 focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none"
    >
      <Icon className="size-4 text-muted-foreground" aria-hidden />
      <span className="flex-1">{label}</span>
      {note && (
        <>
          <span className="size-1.5 rounded-full bg-marquee" aria-hidden />
          <span className="sr-only">{note}</span>
        </>
      )}
      {more && <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden />}
    </button>
  );
}

// A page's title, with ‹ back to the menu.
function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={onBack}
        aria-label={t.backTo(t.menu)}
        className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-tint/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-marquee focus-visible:outline-none"
      >
        <ChevronLeft className="size-4" aria-hidden />
      </button>
      <h2 className="text-sm font-medium">{title}</h2>
    </div>
  );
}
