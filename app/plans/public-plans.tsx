"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FlowPage } from "@/components/flow/flow-page";
import { PlanLimits, PlanPrices } from "@/components/flow/plan-summary";
import { Button } from "@/components/ui/button";
import { ScreenState } from "@/components/ui/screen-state";
import { getPublicPlans } from "@/lib/api/endpoints";

export function PublicPlans() {
  const t = useTranslations("onboarding");
  const common = useTranslations("common");
  const query = useQuery({ queryKey: ["public-plans"], queryFn: getPublicPlans });
  const plans = query.data?.plans ?? [];

  return (
    <FlowPage title={t("plans.title")}>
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
      {query.isSuccess && plans.length === 0 ? <ScreenState kind="empty" title={t("plan.empty")} /> : null}
      {plans.map((plan) => (
        <section key={plan.id} className="grid gap-2 rounded-lg border border-border p-4">
          <h2 className="text-lg font-semibold text-ink">{plan.name}</h2>
          <PlanLimits plan={plan} />
          <PlanPrices plan={plan} />
        </section>
      ))}
      <Button asChild size="field">
        <Link href="/signup">{t("plans.signup")}</Link>
      </Button>
    </FlowPage>
  );
}
