"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { FlowPage } from "@/components/flow/flow-page";
import { FormError } from "@/components/flow/field";
import { PlanLimits } from "@/components/flow/plan-summary";
import { StepGuard } from "@/components/flow/step-guard";
import { useApiErrorText, useStepRedirect } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import { ScreenState } from "@/components/ui/screen-state";
import { getOnboardingPlans, selectSubscription } from "@/lib/api/endpoints";
import { IdempotencyAttempt } from "@/lib/api/idempotency";
import type { BillingPeriod, SelectSubscriptionBody } from "@/lib/api/types";
import { routeForStep } from "@/lib/onboarding-routes";

// A radio value carries the plan id and the period; the price is never sent (the server snapshots it, D-036).
const encode = (planId: string, period: string) => `${planId}|${period}`;

function PlanForm() {
  const t = useTranslations("onboarding.plan");
  const common = useTranslations("common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorText = useApiErrorText();
  const stepRedirect = useStepRedirect();
  const attempt = useRef(new IdempotencyAttempt());
  const query = useQuery({ queryKey: ["onboarding-plans"], queryFn: getOnboardingPlans });

  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plans = query.data?.plans ?? [];
  const selected = query.data?.selected ?? null;
  const value = choice ?? (selected ? encode(selected.planId, selected.billingPeriod) : null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || !value) return;
    const [planId = "", billingPeriod = ""] = value.split("|");
    const body: SelectSubscriptionBody = { planId, billingPeriod: billingPeriod as BillingPeriod };
    setBusy(true);
    setError(null);
    try {
      const res = await selectSubscription(body, attempt.current.keyFor(body));
      attempt.current.clear();
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      router.push(routeForStep(res.onboardingStep));
    } catch (err) {
      if (!stepRedirect(err)) setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <FlowPage title={t("title")} description={t("description")}>
      {query.isPending ? <ScreenState kind="loading" /> : null}
      {query.isError ? (
        <ScreenState
          kind="error"
          action={
            <Button variant="secondary" onClick={() => void query.refetch()}>
              {common("actions.retry")}
            </Button>
          }
        />
      ) : null}
      {query.isSuccess && plans.length === 0 ? <ScreenState kind="empty" title={t("empty")} /> : null}
      {plans.length > 0 ? (
        <form onSubmit={onSubmit} className="grid gap-4">
          {plans.map((plan) => (
            <fieldset key={plan.id} className="grid gap-2 rounded-lg border border-border p-4">
              <legend className="px-1 text-lg font-semibold text-ink">{plan.name}</legend>
              <PlanLimits plan={plan} />
              {plan.prices.length === 0 ? <p className="text-ink-muted">{t("noPrice")}</p> : null}
              {plan.prices.map((price) => (
                <label key={price.period} className="flex min-h-11 items-center gap-3">
                  <input
                    type="radio"
                    name="plan"
                    className="size-5"
                    value={encode(plan.id, price.period)}
                    checked={value === encode(plan.id, price.period)}
                    onChange={() => setChoice(encode(plan.id, price.period))}
                  />
                  <span className="flex flex-1 justify-between gap-3">
                    <span>{t(`periods.${price.period}`)}</span>
                    <MoneyText value={price.amountPoisha} />
                  </span>
                </label>
              ))}
            </fieldset>
          ))}
          <FormError message={error} />
          <Button type="submit" size="field" disabled={busy || !value}>
            {busy ? t("saving") : t("submit")}
          </Button>
        </form>
      ) : null}
    </FlowPage>
  );
}

export function PlanStep() {
  const t = useTranslations("onboarding.plan");
  return (
    <StepGuard step="plan_selection" title={t("title")}>
      {() => <PlanForm />}
    </StepGuard>
  );
}
