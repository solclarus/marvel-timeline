// Reading TMDB's cast credits: which characters a credit names, and how.
// A credit's character is free text, e.g. "Tony Stark / Iron Man (voice)",
// or for a season of a series several roles joined by " | ". Each name is
// matched whole, so "Young Tony Stark" or "Musical Loki" never count.

export interface Credit {
  actor: string;
  character: string;
}

export interface CreditNames {
  // Each name in the credit, without its notes.
  names: string[];
  // Credited only as "(uncredited)": a cameo.
  uncredited: boolean;
  // Only footage reused from earlier works: not an appearance.
  archive: boolean;
}

const NOTE = /\s*\([^)]*\)/g;

export function creditNames(character: string): CreditNames {
  const roles = character.split("|").map((role) => role.trim());
  // A series' roles each carry their own notes: archive only when all do.
  const archive = roles.every((role) => /\(archive footage\)/i.test(role));
  const uncredited = roles.every((role) => /\(uncredited\)/i.test(role));
  const names = roles
    .flatMap((role) => role.replace(NOTE, "").split("/"))
    .map((name) => name.trim())
    .filter(Boolean);
  return { names, uncredited, archive };
}

// Who a character is in the credits: the actors who play this version, and
// the names they're credited under. Both must match, so one actor's other
// roles (Robert Downey Jr.'s Doom) and other versions of one name (each
// Peter Parker) stay apart.
export interface CreditKey {
  actors: string[];
  credits: string[];
}

export type Appearance = "main" | "cameo";

// How a character appears in a work's cast, or not at all. Credited anywhere
// is a main appearance; only uncredited is a cameo; only archive footage
// doesn't count.
export function appearanceIn(cast: Credit[], key: CreditKey): Appearance | null {
  let found: Appearance | null = null;
  for (const credit of cast) {
    if (!key.actors.includes(credit.actor)) continue;
    const { names, uncredited, archive } = creditNames(credit.character);
    if (archive || !names.some((name) => key.credits.includes(name))) continue;
    if (!uncredited) return "main";
    found = "cameo";
  }
  return found;
}
