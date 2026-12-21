"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface QuantityInputProps {
  /** Integer quantity in base units (pieces). */
  value: number;
  onChange: (baseUnits: number) => void;
  unitsPerPack: number;
  disabled?: boolean;
  className?: string;
}

const digitsOnly = (s: string) => s.replace(/\D/g, "").slice(0, 7);
const toInt = (s: string) => (s === "" ? 0 : Number.parseInt(s, 10));

// Carton + piece entry. The value is always whole base units; extra pieces roll into cartons on blur.
export function QuantityInput({ value, onChange, unitsPerPack, disabled, className }: QuantityInputProps) {
  const t = useTranslations("ui.quantity");
  const id = useId();
  const [packs, setPacks] = useState(() => String(Math.floor(value / unitsPerPack)));
  const [units, setUnits] = useState(() => String(value % unitsPerPack));

  function update(nextPacks: string, nextUnits: string) {
    setPacks(nextPacks);
    setUnits(nextUnits);
    onChange(toInt(nextPacks) * unitsPerPack + toInt(nextUnits));
  }

  function normalise() {
    const total = toInt(packs) * unitsPerPack + toInt(units);
    setPacks(String(Math.floor(total / unitsPerPack)));
    setUnits(String(total % unitsPerPack));
  }

  return (
    <div data-slot="quantity-input" className={cn("grid gap-2", className)}>
      <div className="grid grid-cols-2 gap-3">
        <div className="grid gap-1">
          <label htmlFor={`${id}-packs`} className="text-sm text-ink-muted">
            {t("carton")}
          </label>
          <Input
            id={`${id}-packs`}
            inputMode="numeric"
            className="tabular text-lg"
            value={packs}
            disabled={disabled}
            onChange={(e) => update(digitsOnly(e.target.value), units)}
            onBlur={normalise}
          />
        </div>
        <div className="grid gap-1">
          <label htmlFor={`${id}-units`} className="text-sm text-ink-muted">
            {t("piece")}
          </label>
          <Input
            id={`${id}-units`}
            inputMode="numeric"
            className="tabular text-lg"
            value={units}
            disabled={disabled}
            onChange={(e) => update(packs, digitsOnly(e.target.value))}
            onBlur={normalise}
          />
        </div>
      </div>
      <p className="tabular text-sm text-ink-muted" aria-live="polite">
        {t("total", { count: value })} · {t("packSize", { size: unitsPerPack })}
      </p>
    </div>
  );
}
