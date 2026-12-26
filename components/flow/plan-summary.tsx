"use client";

import { useTranslations } from "next-intl";
import { MoneyText } from "@/components/ui/money-text";
import type { Plan } from "@/lib/api/types";

/** Limits of a plan as "label: number" lines. Unknown limit keys are shown by their key. */
export function PlanLimits({ plan }: { plan: Plan }) {
  const t = useTranslations("onboarding.plan");
  return (
    <ul className="text-sm text-ink-muted">
      {Object.entries(plan.limits).map(([key, value]) => (
        <li key={key}>
          {t.has(`limits.${key}` as never) ? t(`limits.${key}` as never) : key}: {value}
        </li>
      ))}
    </ul>
  );
}

/** All prices of a plan, integer poisha shown as taka. */
export function PlanPrices({ plan }: { plan: Plan }) {
  const t = useTranslations("onboarding.plan");
  return (
    <ul className="grid gap-1">
      {plan.prices.map((price) => (
        <li key={price.period} className="flex justify-between gap-3">
          <span>{t(`periods.${price.period}`)}</span>
          <MoneyText value={price.amountPoisha} />
        </li>
      ))}
    </ul>
  );
}
