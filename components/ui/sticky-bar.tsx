import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Field flows put their one primary action here, within thumb reach (docs/04 §5). Shadow only on the top edge.
export function StickyBar({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      data-slot="sticky-bar"
      className={cn(
        "sticky bottom-0 z-30 flex items-center gap-3 border-t border-border bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_-8px_rgb(0_0_0/0.25)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
