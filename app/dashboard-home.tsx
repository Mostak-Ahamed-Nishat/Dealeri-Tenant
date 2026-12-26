"use client";

import { useTranslations } from "next-intl";
import { FlowPage } from "@/components/flow/flow-page";
import { StepGuard } from "@/components/flow/step-guard";
import { StatusPill, type StatusTone } from "@/components/ui/status-pill";
import type { Me } from "@/lib/api/types";

type SubscriptionState = NonNullable<Me["subscription"]>["state"];

const TONES: Record<SubscriptionState, StatusTone> = {
  pending_payment: "warning",
  pending_verification: "info",
  active: "success",
  grace_period: "warning",
  expired: "danger",
  suspended: "danger",
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border py-2">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="text-end text-ink">{children}</dd>
    </div>
  );
}

function Summary({ me }: { me: Me }) {
  const t = useTranslations("onboarding");
  const d = useTranslations("onboarding.dashboard");
  const { tenant, subscription, user } = me;
  return (
    <FlowPage title={d("title")} description={d("activeTitle")}>
      <dl>
        <Row label={d("user")}>{user.name}</Row>
        <Row label={d("phone")}>{user.phoneMasked}</Row>
        <Row label={d("business")}>{tenant?.name}</Row>
        <Row label={d("businessCode")}>{tenant?.businessCode}</Row>
        {subscription ? (
          <>
            <Row label={d("plan")}>{subscription.planName}</Row>
            <Row label={d("subscription")}>
              <StatusPill tone={TONES[subscription.state]} label={t(`subscriptionStates.${subscription.state}`)} />
            </Row>
            {subscription.endsOn ? <Row label={d("endsOn")}>{subscription.endsOn}</Row> : null}
          </>
        ) : null}
      </dl>
      <p className="text-sm text-ink-muted">{d("loginNote")}</p>
    </FlowPage>
  );
}

export function DashboardHome() {
  const t = useTranslations("onboarding.dashboard");
  return (
    <StepGuard step="done" title={t("title")}>
      {(me) => <Summary me={me} />}
    </StepGuard>
  );
}
