import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The theme's own corner radii (globals.css), so a later `rounded-full`
// replaces `rounded-thumb` rather than both reaching the page, where the
// theme's wins.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["surface", "item", "thumb"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
