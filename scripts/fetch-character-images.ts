// Finds each character's page on the Marvel Database (marvel.fandom.com) and
// its main picture, and rewrites src/data/character-images.ts. The wiki
// names pages "Name (Earth-N)", film versions often with a "B" (Earth-688B
// for Sony's films, Earth-1610B for the Spider-Verse's Miles), so each of
// our Earths lists the wiki's to look for, in order. A character with no
// page found keeps their actor's photo. No token needed:
// pnpm fetch:character-images
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { CHARACTERS, type Character } from "../src/data/characters.ts";
import type { EarthId } from "../src/data/works.ts";

const API = "https://marvel.fandom.com/api.php";
// A plain client name; nothing about who runs it.
const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; fan-app-script)" };

// The wiki's names for our Earths, most likely first.
const WIKI_EARTHS: Record<EarthId, string[]> = {
  "616": ["Earth-199999"],
  "10005": ["Earth-10005"],
  "96283": ["Earth-96283"],
  "120703": ["Earth-120703"],
  "688": ["Earth-688B", "Earth-688"],
  "1610": ["Earth-1610B", "Earth-1610"],
  "65": ["Earth-65B", "Earth-65"],
  "42": ["Earth-42B", "Earth-42"],
  "838": ["Earth-838"],
  "828": ["Earth-828"],
  "26320": ["Earth-26320"],
  "701306": ["Earth-701306"],
  "121698": ["Earth-121698"],
  "86445": ["Earth-86445"],
  "89521": ["Earth-89521"],
  "616B": ["Earth-616B"],
  "8311": ["Earth-8311B", "Earth-8311"],
  "14512": ["Earth-14512B", "Earth-14512"],
  "90214": ["Earth-90214B", "Earth-90214"],
  "928": ["Earth-928B", "Earth-928"],
  "138": ["Earth-138B", "Earth-138"],
  "50101": ["Earth-50101B", "Earth-50101"],
  "1218": ["Earth-1218"],
  tva: ["Null-Time Zone"],
  multiverse: [],
};

// Answers kept between runs (in node_modules/.cache, so never committed),
// so a rerun asks the wiki only what it hasn't already.
const CACHE = new URL("../node_modules/.cache/marvel-fandom.json", import.meta.url);
const cache: Record<string, unknown> = existsSync(CACHE)
  ? JSON.parse(readFileSync(CACHE, "utf8"))
  : {};
const saveCache = () => {
  mkdirSync(new URL(".", CACHE), { recursive: true });
  writeFileSync(CACHE, JSON.stringify(cache));
};

async function api(params: Record<string, string>) {
  const url = `${API}?${new URLSearchParams({ format: "json", ...params })}`;
  if (url in cache) return cache[url];
  const answer = await ask(url);
  cache[url] = answer;
  saveCache();
  return answer;
}

async function ask(url: string) {
  // Gently: a pause before each request, and a longer one when the wiki
  // asks to slow down.
  for (let attempt = 0; ; attempt++) {
    await new Promise((r) => setTimeout(r, 250));
    const response = await fetch(url, { headers: HEADERS });
    if (response.ok) return response.json();
    if (attempt >= 5) throw new Error(`${response.status} for ${url}`);
    const wait = Number(response.headers.get("retry-after")) || 5 * (attempt + 1);
    await new Promise((r) => setTimeout(r, wait * 1000));
  }
}

const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);

// Pages named by hand where the wiki's name for someone shares no word
// with ours (Logan is James Howlett there, MJ Michelle Jones).
// Checked against the wiki; those whose film version has no page there
// (Ravonna, Sylvie, the Juggernaut, …) keep their actor's photo.
const PAGES: Record<string, string> = {
  valkyrie: "Brunnhilde (Earth-199999)",
  mj: "Michelle Jones (Earth-199999)",
  logan: "James Howlett (Earth-10005)",
  rogue: "Marie D'Ancanto (Earth-10005)",
  colossus: "Piotr Rasputin (Earth-10005)",
  domino: "Neena Thurman (Earth-10005)",
  "blind-al": "Althea Sanderson (Earth-10005)",
  negasonic: "Eloise Phimister (Earth-10005)",
  "black-bolt": "Blackagar Boltagon (Earth-838)",
  galactus: "Galan (Earth-828)",
  "silver-surfer-2005": "Norrin Radd (Earth-121698)",
  "blade-knight": "Eric Brooks (Earth-89521)",
  ouroboros: "Oburos (Null-Time Zone)",
  "valkyrie-zombies": "Brunnhilde (Earth-89521)",
  lyla: "LYrate Lifeform Approximation (Earth-928B)",
  grandmaster: "En Dwi Gast (Earth-199999)",
  killmonger: "N'Jadaka (Earth-199999)",
  kilgrave: "Kevin Thompson (Earth-199999)",
  weasel: "Jack Hammer (Earth-10005)",
  milo: "Lucien (Earth-688B)",
  "stan-lee": "Stan Lee",
  "spider-man-noir": "Peter Parker (Earth-90214B)",
  "miss-minutes": "Miss Minutes (Earth-TRN870)",
};

// The page for a character: named by hand, else of search results named
// "… (Earth)" for one of their Earth's names, the one sharing most words
// with their names.
async function pageOf(character: Character): Promise<string | null> {
  if (PAGES[character.id]) return PAGES[character.id];
  const earths = WIKI_EARTHS[character.earth];
  const names = character.name.split("/").map((n) => n.trim());
  const ours = new Set(names.flatMap(words));
  for (const earth of earths) {
    for (const name of names) {
      const { query } = await api({
        action: "query",
        list: "search",
        srsearch: `${name} ${earth}`,
        srlimit: "10",
      });
      const fits = (query.search as { title: string }[])
        .map((r) => r.title)
        .filter((t) => !t.includes("/") && t.endsWith(`(${earth})`))
        .map((t) => ({ t, shared: words(t.replace(/\(.*\)/g, "")).filter((w) => ours.has(w)) }))
        .filter((f) => f.shared.length > 0)
        .sort((a, b) => b.shared.length - a.shared.length);
      if (fits[0]) return fits[0].t;
    }
  }
  return null;
}

const pages = new Map<string, string>();
const BATCH = 2;
for (let i = 0; i < CHARACTERS.length; i += BATCH) {
  await Promise.all(
    CHARACTERS.slice(i, i + BATCH).map(async (c) => {
      const page = await pageOf(c);
      if (page) pages.set(c.id, page);
    }),
  );
}

// Each page's main picture, fifty pages a request.
const images = new Map<string, string>();
const titles = [...new Set(pages.values())];
for (let i = 0; i < titles.length; i += 50) {
  const { query } = await api({
    action: "query",
    prop: "pageimages",
    pithumbsize: "200",
    redirects: "1",
    titles: titles.slice(i, i + 50).join("|"),
  });
  const renamed = new Map<string, string>(
    [...(query.normalized ?? []), ...(query.redirects ?? [])].map(
      (r: { from: string; to: string }) => [r.to, r.from],
    ),
  );
  for (const page of Object.values(query.pages) as {
    title: string;
    thumbnail?: { source: string };
  }[]) {
    if (page.thumbnail) images.set(renamed.get(page.title) ?? page.title, page.thumbnail.source);
  }
}

// A picture's address, kept short: its path and cache key under the wiki's
// image host (see `characterImageUrl`), or the whole address if it's
// elsewhere.
const WIKI_IMAGE =
  /^https:\/\/static\.wikia\.nocookie\.net\/marveldatabase\/images\/(.+?)\/revision\/latest(?:\/scale-to-width-down\/\d+)?\?cb=(\d+)$/;
const stored = (url: string) => {
  const match = WIKI_IMAGE.exec(url);
  return match ? `${match[1]}?${match[2]}` : url;
};

const lines: string[] = [];
const pageLines: string[] = [];
for (const c of CHARACTERS) {
  const page = pages.get(c.id);
  const image = page && images.get(page);
  if (!image) continue;
  lines.push(`  "${c.id}": ${JSON.stringify(stored(image))},`);
  pageLines.push(`  "${c.id}": ${JSON.stringify(page)},`);
}
writeFileSync(
  new URL("../src/data/character-images.ts", import.meta.url),
  `// Generated by \`pnpm fetch:character-images\` from the Marvel Database
// (marvel.fandom.com); don't edit by hand. Each character's main picture,
// shown in place of their actor's photo: its path under the wiki's image
// host and its cache key (see \`characterImageUrl\`), or a whole address
// where it lives elsewhere. Their pages there are kept apart, for the
// script: the app never loads them.
export const CHARACTER_IMAGES: Record<string, string> = {
${lines.join("\n")}
};

export const CHARACTER_PAGES: Record<string, string> = {
${pageLines.join("\n")}
};
`,
);
console.log(`${lines.length} of ${CHARACTERS.length} characters have a picture`);
for (const c of CHARACTERS) {
  if (!pages.has(c.id)) console.log(`no page   ${c.id}`);
  else if (!images.get(pages.get(c.id)!)) console.log(`no image  ${c.id} (${pages.get(c.id)})`);
}
