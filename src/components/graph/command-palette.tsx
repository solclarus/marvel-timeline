import {
  UserRound,
  CalendarDays,
  ChartColumnBig,
  Eye,
  History,
  Image,
  Info,
  Languages,
  Map,
  Moon,
  Route,
  Signpost,
  Sun,
  Type,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { CHARACTERS } from "@/data/characters";
import { ROUTES } from "@/data/routes";
import { FRANCHISE_META, type WorkNode } from "@/data/works";
import type { ViewMode } from "@/lib/graph/layout";
import { WORK_BY_ID } from "@/lib/graph/relations";
import { LOCALE_NAMES, useI18n, type Locale } from "@/lib/i18n";
import { useNodeArt } from "@/lib/node-art";
import { toggleOverlay, useOverlay } from "@/lib/overlay";
import { useTheme } from "@/lib/theme";
import type { Display } from "@/lib/url-state";
import { cn } from "@/lib/utils";
import { toggleWatched, useWatched } from "@/lib/watched";

import { Poster } from "./poster";
import { searchWorks } from "./search-box";
import { showView, viewOf, VIEWS } from "./views";

interface Props {
  selectedId: string | null;
  display: Display;
  onDisplayChange: (display: Display) => void;
  mode: ViewMode;
  onModeChange: (mode: ViewMode) => void;
  onProgressOpen: () => void;
  onRouteOpen: (id: string) => void;
  onCharacterOpen: (id: string) => void;
  onAbout: () => void;
  onSearchSelect: (id: string) => void;
}

interface Item {
  key: string;
  label: string;
  icon?: typeof Map;
  work?: WorkNode;
  // On now (a current setting): marked in orange.
  current?: boolean;
  // Extra words it answers to, in both languages.
  keywords?: string;
  run: () => void;
}

const normalize = (text: string) => text.normalize("NFKC").toLowerCase();

// Cmd/Ctrl+K: a palette of commands and works, run from the keyboard alone.
// Typing narrows both; ↑ ↓ pick, Enter runs, Escape closes. "/" still jumps
// to the search field.
export function CommandPalette(props: Props) {
  const { t, titleOf, locale, setLocale } = useI18n();
  const [art, setArt] = useNodeArt();
  const [theme, setTheme] = useTheme();
  const watched = useWatched();
  const [open, setOpen] = useOverlay("palette");
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleOverlay("palette");
        setQuery("");
        setActive(0);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const selected = props.selectedId ? WORK_BY_ID.get(props.selectedId) : undefined;
  const commands: Item[] = [
    ...(selected
      ? [
          {
            key: "watched",
            label: t.markWatched(titleOf(selected)),
            icon: Eye,
            current: watched.has(selected.id),
            keywords: "watched 観た",
            run: () => toggleWatched(selected.id),
          },
        ]
      : []),
    {
      key: "progress",
      label: t.progress,
      icon: ChartColumnBig,
      keywords: "progress watching stats 視聴 記録 統計",
      run: props.onProgressOpen,
    },
    // What to look at, as in the View menu; the list's order only for it.
    ...VIEWS.map(({ value, label, icon }) => ({
      key: `view-${value}`,
      label: `${t.displayLabel}: ${t[label] as string}`,
      icon,
      current: viewOf(props.display, props.mode) === value,
      keywords:
        "view show map list release timeline chronology characters 見せ方 表示 マップ リスト 公開 時系列 キャラクター",
      run: () => showView(value, props.onDisplayChange, props.onModeChange),
    })),
    ...(props.display === "list"
      ? (
          [
            ["recommended", t.modeRecommended, Route],
            ["release", t.modeRelease, CalendarDays],
            ["chronology", t.modeChronology, History],
          ] as const
        ).map(([value, name, icon]) => ({
          key: `mode-${value}`,
          label: `${t.orderLabel}: ${name}`,
          icon,
          current: props.mode === value,
          keywords: "order recommended release timeline chronology 並び順 おすすめ 公開 時系列",
          run: () => props.onModeChange(value),
        }))
      : []),
    ...(
      [
        ["poster", t.artPoster, Image],
        ["logo", t.artLogo, Type],
      ] as const
    ).map(([value, name, icon]) => ({
      key: `art-${value}`,
      label: `${t.nodeArt}: ${name}`,
      icon,
      current: art === value,
      keywords: "posters titles logos ポスター タイトル",
      run: () => setArt(value),
    })),
    ...(
      [
        ["light", t.themeLight, Sun],
        ["dark", t.themeDark, Moon],
      ] as const
    ).map(([value, name, icon]) => ({
      key: `theme-${value}`,
      label: `${t.theme}: ${name}`,
      icon,
      current: theme === value,
      keywords: "theme light dark テーマ ライト ダーク",
      run: () => setTheme(value),
    })),
    ...(["en", "ja"] as Locale[]).map((value) => ({
      key: `locale-${value}`,
      label: `${t.language}: ${LOCALE_NAMES[value]}`,
      icon: Languages,
      current: locale === value,
      keywords: "language english japanese 言語 英語 日本語",
      run: () => setLocale(value),
    })),
    ...ROUTES.map((route) => ({
      key: `route-${route.id}`,
      label: `${t.routes}: ${locale === "ja" ? route.titleJa : route.title}`,
      icon: Signpost,
      keywords: "route routes ルート 視聴ルート",
      run: () => props.onRouteOpen(route.id),
    })),
    {
      key: "about",
      label: t.about,
      icon: Info,
      keywords: "about tmdb このサイトについて",
      run: props.onAbout,
    },
  ];

  const q = normalize(query.trim());
  // Commands whose name matches come before those found by a keyword.
  const shownCommands = q
    ? [
        ...commands.filter((c) => normalize(c.label).includes(q)),
        ...commands.filter(
          (c) => !normalize(c.label).includes(q) && normalize(c.keywords ?? "").includes(q),
        ),
      ]
    : commands;
  const works: Item[] = searchWorks(query).map((work) => ({
    key: `work-${work.id}`,
    label: titleOf(work),
    work,
    run: () => props.onSearchSelect(work.id),
  }));
  // Characters only once something is typed, by either name or an actor's:
  // there are too many to list.
  const characters: Item[] = q
    ? CHARACTERS.filter((c) =>
        normalize([c.name, c.nameJa, ...c.actors].join(" ")).includes(q),
      ).map((c) => ({
        key: `character-${c.id}`,
        label: `${t.characters}: ${locale === "ja" ? c.nameJa : c.name}`,
        icon: UserRound,
        run: () => props.onCharacterOpen(c.id),
      }))
    : [];
  // Works first once something is typed: that's mostly what's looked for.
  const items = q ? [...works, ...characters, ...shownCommands] : shownCommands;
  const index = Math.min(active, Math.max(0, items.length - 1));

  const run = (item: Item | undefined) => {
    if (!item) return;
    setOpen(false);
    item.run();
  };

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${index}"]`)?.scrollIntoView({ block: "nearest" });
  }, [index]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        closeLabel={t.close}
        initialFocus={inputRef}
        className="top-[20vh] max-w-xl translate-y-0 p-0"
      >
        <DialogTitle className="sr-only">{t.palette}</DialogTitle>
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              setActive((index + step + items.length) % Math.max(1, items.length));
            } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              run(items[index]);
            }
          }}
          role="combobox"
          aria-expanded
          aria-controls="palette-list"
          aria-activedescendant={items[index] ? `palette-${items[index].key}` : undefined}
          placeholder={t.palettePlaceholder}
          className="h-14 w-full border-b border-tint/10 bg-transparent pr-12 pl-5 text-base outline-none placeholder:text-muted-foreground"
        />
        {/* The WAI-ARIA combobox pattern: the input keeps focus and moves the
            active option with aria-activedescendant, so the options take
            clicks but no keys of their own. */}
        {/* oxlint-disable jsx-a11y/no-noninteractive-element-to-interactive-role, jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events */}
        <ul
          ref={listRef}
          id="palette-list"
          role="listbox"
          aria-label={t.palette}
          className="max-h-[50vh] overflow-y-auto p-2"
        >
          {items.length === 0 && (
            <li className="px-3 py-2 text-sm text-muted-foreground">{t.noMatches}</li>
          )}
          {items.map((item, i) => (
            <li
              key={item.key}
              id={`palette-${item.key}`}
              data-index={i}
              role="option"
              aria-selected={i === index}
              onMouseMove={() => setActive(i)}
              onClick={() => run(item)}
              className={cn(
                "flex items-center gap-3 rounded-item px-3 py-2 text-sm",
                i === index && "bg-accent",
                item.current && "text-marquee",
              )}
            >
              {item.work ? (
                <span className="relative block h-9 w-6 shrink-0 overflow-hidden rounded-thumb bg-muted">
                  <Poster work={item.work} compact />
                </span>
              ) : (
                item.icon && <item.icon className="size-4 shrink-0 opacity-80" aria-hidden />
              )}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.work && (
                <span
                  className={`size-1.5 shrink-0 rounded-full ${FRANCHISE_META[item.work.franchise].colorClass}`}
                  aria-hidden
                />
              )}
            </li>
          ))}
        </ul>
        {/* oxlint-enable jsx-a11y/no-noninteractive-element-to-interactive-role, jsx-a11y/prefer-tag-over-role, jsx-a11y/click-events-have-key-events */}
      </DialogContent>
    </Dialog>
  );
}
