import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Posted/settled records are immutable: show this banner plus a "Correction" action, never an edit button (docs/04 §8).
export function CorrectionBanner({ action, className }: { action?: ReactNode; className?: string }) {
  const t = useTranslations("ui.correction");
  return (
    <div
      data-slot="correction-banner"
      role="note"
      className={cn(
        "flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:flex-row sm:items-center",
        className,
      )}
    >
      <Lock aria-hidden className="size-5 shrink-0 text-info-text" />
      <div className="flex-1">
        <p className="font-semibold text-ink">{t("title")}</p>
        <p className="text-ink-muted">{t("body")}</p>
      </div>
      {action}
    </div>
  );
}
