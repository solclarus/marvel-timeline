import * as m from "motion/react-m";

import { cn } from "@/lib/utils";

export function FabBar({
  from,
  className,
  children,
}: {
  from: "top" | "bottom";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <m.div
      initial={{ y: from === "top" ? -60 : 60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={cn("flex items-center gap-1 rounded-full hud-glass p-2", className)}
    >
      {children}
    </m.div>
  );
}

export function FabDivider({ vertical = false }: { vertical?: boolean }) {
  return (
    <div className={vertical ? "my-0.5 h-px w-5 bg-border/60" : "mx-0.5 h-5 w-px bg-border/60"} />
  );
}
