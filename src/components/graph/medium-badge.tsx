import { Film, Palette, Tv } from "lucide-react";

import type { Medium } from "@/data/works";

// Each kind of work: its name and its icon.
export const MEDIUM_META: Record<
  Medium,
  { label: "mediumMovie" | "mediumSeries" | "mediumAnimation"; icon: typeof Film }
> = {
  movie: { label: "mediumMovie", icon: Film },
  series: { label: "mediumSeries", icon: Tv },
  animation: { label: "mediumAnimation", icon: Palette },
};
