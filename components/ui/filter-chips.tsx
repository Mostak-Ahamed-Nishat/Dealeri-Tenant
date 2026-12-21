"use client";

import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface FilterChip {
  key: string;
  label: string;
}

interface FilterChipsProps {
  chips: FilterChip[];
  onRemove: (key: string) => void;
  onClearAll?: () => void;
  className?: string;
}

// Active filters as removable chips (docs/04 §8). Each chip is a 44px-tall button.
export function FilterChips({ chips, onRemove, onClearAll, className }: FilterChipsProps) {
  const t = useTranslations("ui.filters");
  if (chips.length === 0) return null;
  return (
    <div data-slot="filter-chips" className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onRemove(chip.key)}
          aria-label={t("remove", { label: chip.label })}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-sm text-ink hover:border-secondary-border"
        >
          {chip.label}
          <X aria-hidden className="size-4 text-ink-muted" />
        </button>
      ))}
      {onClearAll && chips.length > 1 ? (
        <button
          type="button"
          onClick={onClearAll}
          className="h-11 px-2 text-sm text-ink underline underline-offset-4 hover:text-ink-muted"
        >
          {t("clearAll")}
        </button>
      ) : null}
    </div>
  );
}
