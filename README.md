<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/favicon-dark.svg" />
    <img src="public/favicon.svg" alt="" width="40" height="40" align="center" />
  </picture>
  TVA — Timeline Viewing Assistant
</h1>

_For all titles. Always._

An unofficial, fan-made interactive map of Marvel viewing order across the MCU, Netflix's Defenders Saga, Fox X-Men, the pre-MCU films Deadpool & Wolverine brings back, legacy Spider-Man, the SSU, and the Spider-Verse films. Pick a work to see what it builds on. A work outside the MCU is on the map only when it ties into it; About lists the works left off.

Static SPA built with Vite + React. Live at https://tva.solclarus.me/.

## Using the map

The bottom bar holds three controls: **Search**, **View** and the **Menu**. Only one menu or dialog is open at a time, and while one is, the map's tooltips stay hidden (and on phones and tablets the card steps aside). The **View** panel holds everything about what's shown, filters included; the menu has two groups: _Watching_ (your watching card) and _App_ (**How to use**: the views, what the lines mean, routes to try and tips, on one page; **Settings**: language and theme; and **About**).

- **Select** a poster to highlight the works just before and after it; the map zooms to fit them. In release and timeline order, where works sit by date, only the poster lights up. **Search** (`/`) finds any work and reveals it if it's filtered out. **⌘K / Ctrl+K** opens a command palette: type to find a work or a command (map or list, order, posters or titles, theme, language, your watching, About, and watched for the selected work), ↑ ↓ to pick, Enter to run.
- **The card** holds the selection — across the top on phones and tablets, and as a sidebar on the left on wide screens (the map then fits a selection beside it): the poster, the title, then what it is in small labels with icons, in pairs (type and franchise — with an MCU work's phase —, Earth and release date (with the days to go, for a work still to come), running time and where it streams by subscription in Japan linking to TMDB's page of every way to watch it; data by JustWatch, credited in About), and along its foot Watch first on the left and the eye (watched) on the right. **Watch first** on it (☰ and a count) folds out everything to watch before the work, in order, with the total running time; picking one moves the card to that work, and ‹ steps back. The map or list behind stays as it was; ✕ (or Escape, after folding the list) closes the card. The card comes in three sizes, ⌃ a step smaller and ⌄ a step larger: everything; as tall as its poster (the title, what it is in a line, Watch first, who's in it and the eye, opening a list widens it to everything); or a bar (the title, the eye and ✕) so the view shows. The selection stays, and so does the size for the next card.
- **Home** (the bare address): a dashboard laid out like a hologram table. In the middle the connections map, to drag about and zoom (it opens where the map does; watched works lit), with the places' globe rising beneath it (a pin lists the works set there) and the whole recommended order as a scale across the top, lit as far as you've watched. The readouts stand either side, unframed and mostly as pictures, yours on the left and the universe's on the right. Yours: the next work to watch (its poster, what it builds on as posters ticked once watched, how many works it leads into, who's in it as faces; **Open** and **Watched**, with **Undo** for a moment after; **Mark several** opens the list already picking) and the six after it, how far through you are (a ring, hours watched and left, and the MCU phase by phase, each phase's column named with how many of how many), what you watched last, and routes as rings of how far through each you are (on taller screens). The universe's: what's coming as posters with a countdown, every work as a cell in its franchise's color (lit once watched), and works by release year (into the release or story calendar). Picking anything on home — a work, a character, a route — opens its card right there, and the map and the globe follow it: the map brings the work to the middle and lights what's just before and after it, the globe turns to its places. Only the links named for a view (**See on the map**, **Release**, **Places**…) and the bar move to another screen. On a phone home keeps to what a phone is opened for, in that order: the next work (with where it falls in the order) and those after it, what's coming, progress, and routes; the map, the globe, the scale, what was watched last, every work's cells and the years are the computer's.
- **View**: first where to look — **Home**, **Works**, **Characters** or **Places** — then, for the works, how: as a **Map** of how they connect or a **List**, in one **Order** the two share (recommended, release date, or in-story chronology; on the map the first is called **Connections**, since it draws how the works connect rather than an order, and the last two are calendars), and the filters below. **Works** comes back as it was last laid out. Phones open on the list, computers on the map. The list shows every work in its order, split by saga or decade; picking one keeps what comes before and after it bright and dims the rest. Release date is a calendar, a row per year and a column per month (as wide as its busiest year needs), with a line at today; the chronology gives each in-story year a row, in story order. Year and month labels stay on screen as the map pans, and a colored bar under each poster shows its franchise or Earth.
- **Your watching** (Menu) opens a card of your own: how many works and hours you've watched of what's out, then the MCU phase by phase and every franchise. **Share** shares your progress as a picture (1200×630: works watched, the share, hours, the MCU phase by phase) with a line of text and the site's address — through the share sheet on phones, or a preview to save or copy elsewhere.
- **Characters**: beside Watch first along a work card's foot, 👥 (and a count) folds out who's in it as rows — credited first, then cameos, each with their Earth and how many works they're in; the two fold out like tabs, one at a time. Picking one opens their card — the works they appear in, in watch order, cameos marked, with the total time — and lights those works on the map; ‹ leads back. The command palette finds a character by either name or an actor's (`Hugh Jackman`), and `?list=character:tony-stark` links to one. Another Earth's version (each Peter Parker) is a character of its own. **View → Characters** shows who lives on which Earth: every Earth the works are set on as a circle in its map color, apart from the others (those with no characters yet small), the MCU's in the middle. Each circle's characters sit in a pattern for their number (a regular polygon for a few; a centre and rings round it, each about as full), each Earth's lead in the middle (the one billed first in the most works: Iron Man, each Spider-Man, Wolverine) and the rest by billing outward, and on the MCU's the teams leaning toward their own side. Everyone sits only in their own Earth's; those who crossed onto another on screen (`src/data/crossings.ts`, kept by hand: a work set on several Earths doesn't mean everyone in it travelled) sit on the side facing it; opening one draws an arrow to each Earth they went to, and their card says in which work. Earths are laid out like a physical system: each pulled toward just touching the MCU's (the Spider-Verse's toward Miles'), circles and names pushing apart, so they settle evenly round it. For fun, our own world, Earth-1218, holds Stan Lee alone, tied to no work. It pans and zooms like the map.
- **Places** (View → Places): where the stories take place, on a globe drawn as a hologram (three.js, loaded only when first shown). On a computer two lists stand beside it: every work with a place on the left (giving way to the card), and every place, the busiest first, on the right, where a picked place lists its works (‹ back to every place). A pin for each place, the same place in several works one pin; picking one lists its works, and picking a work opens its card. With a card open its places stand out, named, and the globe turns to them; drag to turn it. Fictional places (Sokovia, Wakanda) sit roughly where the story puts them, marked as such. A scale up, **Space** shows every world the works visit, Earth among them, scattered as the stories place them (the Nine Realms round Earth, Kree space, the Nova Empire's side where the Guardians roam; positions are approximate); picking one lists its works, and picking Earth comes back down to the globe. A work set mostly off Earth opens on space. So far for MCU films, compiled by hand in `src/data/locations.ts` (the story's places, not where it was filmed).
- **Routes** (Menu → How to use) are short themed paths — straight to Avengers: Doomsday, the MCU's Spider-Man, Fox's X-Men, the Defenders Saga — each opening as a card.
- **Watched**: the card's eye button (orange when on) marks a work, remembered on the device; the map shows an eye on its poster and a list a orange eye at the row's end, and a watch-first list adds how much is left. **Mark all watched** (or **Unmark all**) does a whole watch-first list or route at once. **Select** at the top of the list view picks any works (tap rows, shift-click a run, or **Select all** on a saga or decade), then a bar marks them watched or not; Escape or **Done** leaves. Only works already out are marked.
- On the widest screens (1280px on), the View panel's controls line the top instead: where to look, then for the works map or list, the order, posters or titles, and a **Filter** button opening the filters; the search and the menu sit at the right and the card below the bar.
- **Filters** (in the View panel): the map opens on the MCU alone; tap a group chip (or **Show all**) to bring in the other franchises. Films, live-action series and animation, each on or off (hidden works are bridged, so a film that follows a series still links to the films before it); group by franchise or by Earth; tap a group chip to show or hide it, long-press or right-click to show only that one. A dot on the View button (and on **Filter**) means the filters have changed from how the map opens. Posters or title logos (on the map and in lists; English logos in either language, on wider tiles, a dark logo drawn white) are chosen in the menu's **Settings** and remembered on the device.
- **Menu** pages: **How to use** (the views, what the two kinds of line mean, routes to try, tips) and **Settings**: language and theme (Light or Dark; until one is picked, the device's setting holds; a pick is remembered).
- **Sagas**: in recommended order the MCU phases sit inside saga frames (Infinity: 1–3, Multiverse: 4–6, Mutant: 7 on); works outside the phases, like the One-Shots, sit just outside their saga.
- **Hover** a group card or MCU phase (or tap its label) to focus it.
- **Navigate**: scroll or drag to pan, pinch (or ⌘/Ctrl + scroll) to zoom.
- **Language**: English or Japanese (Menu → Settings); the first visit follows the browser, later visits remember the choice. Both English and Japanese titles are searchable.

The app can be added to a home screen (it has a web manifest and icons). It has no service worker, on purpose: every visit loads the latest data.

While it loads, a boot screen draws a timeline and lights its works in order; it stays a moment longer on purpose (about two seconds the first time in a tab, a glimpse after) and until the globe on home has painted, then fades into the app.

The view is kept in the URL (`work`, `view`, `list` (including `list=progress`), `mode`, `group`, `show`, `media`), so any state can be shared as a link: home is the bare address, and every other screen names itself (`view=map`, `view=list`…). **Share** on the Your watching card shares a picture of how much you've watched, with a line ("I've watched 24 of the 132 Marvel works out so far (18%, 48h).") and the site's address.

## Development

```sh
pnpm install
pnpm dev
```

Hosted as an assets-only Cloudflare Worker (`cloudflare.config.ts`), deployed with Cloudflare's `cf` CLI. CI deploys main once its checks pass (`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets); `pnpm run deploy` does the same by hand after `cf auth login`. The old GitHub Pages address, solclarus.github.io/marvel-timeline, forwards there, query and all, from the `marvel-timeline` repository that holds only that page, so links shared before the move still open.

## Data

Everything lives in `src/data/works.ts`: works, dependencies, Earths, release dates, and TMDB poster paths, edited by hand.

- **What goes on the map** answers what to watch before what, not everything Marvel made:
  1. MCU canon (Marvel Studios and Marvel Television) always, even a work that stands alone.
  2. Anything else only when a line reaches the MCU: a sequel, prequel, crossover or reference (Deadpool & Wolverine's Blade films and Elektra, No Way Home's earlier Spider-Men). Two steps away doesn't count. `pnpm test` checks this.
  3. A series that's on keeps its main line (the Fox X-Men films), not spin-offs in another medium.
  4. Announced works once they have an official title and at least a year.
  5. No shorts or extras (web series), unless a work on the map builds on one.
- `src/data/not-on-the-map.ts` lists the works left off and what would bring each in; About shows it. When a new work ties one in, move it to `works.ts` with the tie in `dependsOn` and run `pnpm fetch:runtimes`. Works taken off the map keep their full entries in git history (`git show 59762a9:src/data/works.ts`).
- `dependsOn` lists what a work builds on; `reference` edges are drawn but don't count as prerequisites.
- `animated: true` marks animated films and series, which the media filter treats as animation rather than films or series.
- Routes live in `src/data/routes.ts`: a list of works, or a goal whose direct prerequisites are taken; the app orders them.
- `TMDB_TOKEN=… pnpm check:new` lists Marvel Studios works and seasons on TMDB, out in the last year or coming, that the map doesn't have. Each goes into `works.ts`, or into `src/data/reviewed-on-tmdb.ts` with why it's left off (`untilDated` brings an undated one back once TMDB dates it).
- Streaming in Japan is in `src/data/providers.ts`, generated from TMDB by `pnpm fetch:providers` (subscription services only; a season uses its show's; data by JustWatch, credited in About). It changes often, so every deploy refreshes it from TMDB instead of waiting for a commit, and main is rebuilt and deployed every Monday; the committed copy is what local builds and pull requests use.
- Title logos are in `src/data/logos.ts`, generated from TMDB by `pnpm fetch:logos`: each work's English logo (a season uses its show's), preferring one in color over plain white, black or gray among the best-voted few (measured in a headless browser, so it needs Playwright's Chromium or `PLAYWRIGHT_CHANNEL=chrome`), and kept while TMDB still lists it. Some works have no logo in color; the app draws a dark one without color white.
- Running times are in `src/data/runtimes.ts`, generated from TMDB by `pnpm fetch:runtimes` (works without a full runtime yet are left out).
- Characters are compiled by hand in `src/data/characters.ts`: each with its Earth, the actors who play that version, and the names the credits use for them. `pnpm fetch:characters` reads every work's cast from TMDB and writes `src/data/appearances.ts`: a credit counts when its actor and a whole name both match, in a work set on the character's Earth (so What If variants stay out); uncredited only is a cameo, archive footage doesn't count. It also keeps how high each is billed (the works they lead, and their place in each cast list), for who sits in the middle of their Earth, and each character's portrait: TMDB has no pictures of characters, so it's the photo of the actor who plays them in the most works. It ends by listing actors in four or more works who play no character yet, as candidates to add.
- Character pictures are in `src/data/character-images.ts`, generated by `pnpm fetch:character-images` from the Marvel Database (marvel.fandom.com): each character's page there, found by name and the wiki's name for their Earth (`Earth-199999` for the MCU's, a `B` for many film versions, the `Null-Time Zone` for the TVA), or named by hand in the script where the wiki's name shares no word with ours; its main picture is shown in place of the actor's photo, which stays for those with no page. Answers are cached in `node_modules/.cache`, and requests are spaced out.
- `releasePrecision: "month" | "year"` marks works announced only to the month or year; `poster: ""` shows stand-in art until TMDB has one.
- `titleJa` is the Japanese title (TMDB's ja-JP listing, lightly cleaned up). `earths` lists the Earths a work is set on or crosses into, home first (defaults to its franchise's Earth). `EARTH_META` cites where each Earth number comes from.
- Each work's `tmdb` id points at its themoviedb.org movie or TV season, the source of its date and poster. `TMDB_TOKEN=… pnpm check:tmdb` lists works whose date has drifted from TMDB's (its earliest theatrical or first air date), or whose poster TMDB no longer lists; a poster that TMDB still lists stays, even after TMDB's main poster changes. Every TMDB script also reads `TMDB_TOKEN` from an ignored `.env.local`. A weekly workflow (`.github/workflows/tmdb-check.yml`, also runnable by hand) runs them all with the `TMDB_TOKEN` repository secret and keeps one issue open with anything to update.

### When a work comes out

What a work builds on is only certain once it's out, so a release is worth a pass over its entry (e.g. Avengers: Doomsday, 16 December 2026):

1. **Its ties.** Fix `dependsOn` against the work itself: a `prerequisite` the story needs, a `reference` for a cameo or a mention. Ties that surprise often reach works outside the MCU; check `not-on-the-map.ts` for any this brings in.
2. **What builds on it.** Works announced after it (the next Avengers film, a sequel) may now take it as a prerequisite.
3. **Story placement.** `setYear` and `chronologyOrder` for the chronology, `recommendedOrder` for the map, `earths` for any Earth it visits.
4. **TMDB.** `pnpm check:tmdb` for the final date and poster, then `pnpm fetch:runtimes` once TMDB has its running time, and `pnpm fetch:characters` once it has the cast.
5. **Routes.** A route whose goal it is (`doomsday-direct`) picks up new ties on its own; a listed route may want it added or a goal moved on to the next work.
6. `pnpm test`: every work outside the MCU must still tie into it.

## Scripts

| Command                       | Description                                                      |
| ----------------------------- | ---------------------------------------------------------------- |
| `pnpm build`                  | Typecheck and build to `dist/`                                   |
| `pnpm test`                   | Unit tests                                                       |
| `pnpm test:e2e`               | Browser tests against the production build (Playwright)          |
| `pnpm lint` / `pnpm format`   | oxlint / oxfmt                                                   |
| `pnpm fix`                    | Apply lint fixes (incl. canonical Tailwind classes), then format |
| `pnpm check:tmdb`             | Compare dates and posters with TMDB (needs a token)              |
| `pnpm check:new`              | List new Marvel Studios works on TMDB (needs a token)            |
| `pnpm fetch:runtimes`         | Regenerate running times from TMDB (needs a token)               |
| `pnpm fetch:providers`        | Regenerate streaming in Japan from TMDB (needs a token)          |
| `pnpm fetch:logos`            | Regenerate title logos from TMDB (needs a token)                 |
| `pnpm fetch:characters`       | Regenerate characters' appearances from TMDB (needs a token)     |
| `pnpm fetch:character-images` | Regenerate character pictures from the Marvel Database           |

Tailwind classes are kept canonical (`better-tailwindcss/enforce-canonical-classes` in `.oxlintrc.json`, e.g. `bg-white/[0.05]` → `bg-white/5`). A pre-commit hook (simple-git-hooks + lint-staged) fixes and formats staged files; `pnpm install` sets it up.

CI (`.github/workflows/ci.yml`) runs format, lint, typecheck, unit tests, build, and the Playwright tests (including an axe check of each main screen, in both themes, against WCAG 2.1 A and AA) on every push and PR, and deploys `main` to Cloudflare once both pass — also every Monday (and on demand), so streaming stays current. Locally, `PLAYWRIGHT_CHANNEL=chrome pnpm test:e2e` uses an installed Chrome instead of downloading one.

## License & credits

Source code: [MIT](LICENSE). The license doesn't extend to film and series titles, characters, logos, or posters, which belong to their owners; this is an unofficial fan project, not affiliated with Marvel, Disney, Sony Pictures, Netflix, or 20th Century Studios.

Release dates and posters come from [TMDB](https://www.themoviedb.org/). This website uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB. The same notices are shown in the app's About dialog.
