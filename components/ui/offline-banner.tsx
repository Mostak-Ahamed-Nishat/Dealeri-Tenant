"use client";

import { WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { cn } from "@/lib/utils";

// Offline is a normal, neutral state — not a red alarm (docs/04 §6).
export function OfflineBanner({ forceVisible = false, className }: { forceVisible?: boolean; className?: string }) {
  const t = useTranslations("ui.offline");
  const online = useOnlineStatus();
  if (online && !forceVisible) return null;
  return (
    <div
      data-slot="offline-banner"
      role="status"
      className={cn(
        "flex items-center gap-2 border-b border-border bg-surface px-4 py-2 text-sm text-ink-muted",
        className,
      )}
    >
      <WifiOff aria-hidden className="size-4 shrink-0" />
      {t("banner")}
    </div>
  );
}
