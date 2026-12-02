import { WORKS, type WorkNode } from "@/data/works";

const MAX_RESULTS = 8;

// Case- and width-insensitive (NFKC folds full-width forms), with
// punctuation such as ・ and ／ treated as spaces, in any script.
const normalize = (text: string) =>
  text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

// Both titles are searchable whatever the UI language.
const INDEX = WORKS.map((work) => ({
  work,
  keys: [normalize(work.title), normalize(work.titleJa)],
}));

// Title prefix matches first, then word-start matches, then the rest, each
// by release date.
export function searchWorks(query: string): WorkNode[] {
  const q = normalize(query);
  if (!q) return [];
  const rank = (keys: string[]) =>
    Math.min(...keys.map((key) => (key.startsWith(q) ? 0 : key.includes(` ${q}`) ? 1 : 2)));
  return INDEX.filter(({ keys }) => keys.some((key) => key.includes(q)))
    .sort(
      (a, b) => rank(a.keys) - rank(b.keys) || a.work.releaseDate.localeCompare(b.work.releaseDate),
    )
    .slice(0, MAX_RESULTS)
    .map(({ work }) => work);
}
