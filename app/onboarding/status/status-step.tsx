"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { FlowPage } from "@/components/flow/flow-page";
import { StepGuard } from "@/components/flow/step-guard";
import { useApiErrorText } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { ScreenState } from "@/components/ui/screen-state";
import { StatusPill, type StatusTone } from "@/components/ui/status-pill";
import { getOnboardingStatus } from "@/lib/api/endpoints";
import type { OnboardingStatus } from "@/lib/api/types";
import { routeForStep } from "@/lib/onboarding-routes";

const DEFAULT_POLL_SEC = 15;

type View = "blocked" | "approved" | "rejected" | "waiting";

function viewOf(status: OnboardingStatus): View {
  if (status.platformState === "frozen") return "blocked";
  if (status.onboardingStep === "done" || status.payment?.state === "approved") return "approved";
  if (status.payment?.state === "rejected") return "rejected";
  return "waiting";
}

const TONES: Record<View, StatusTone> = { blocked: "danger", approved: "success", rejected: "danger", waiting: "info" };

function StatusView() {
  const t = useTranslations("onboarding.status");
  const common = useTranslations("common");
  const format = useFormatter();
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorText = useApiErrorText();
  // The response is no-store, so the browser never sends If-None-Match itself: remember the ETag here.
  const etag = useRef<string | null>(null);
  const last = useRef<OnboardingStatus | null>(null);

  const query = useQuery({
    queryKey: ["onboarding-status"],
    queryFn: async (): Promise<OnboardingStatus> => {
      const res = await getOnboardingStatus(last.current ? etag.current : null);
      if (res.notModified && last.current) return last.current;
      if (res.notModified) throw new Error("304 without a cached status");
      etag.current = res.etag;
      last.current = res.status;
      return res.status;
    },
    // Poll hint from the server (15 s while pending, 0 = nothing pending any more).
    refetchInterval: (q) => {
      const hint = q.state.data?.retryAfterSec;
      return hint === undefined ? DEFAULT_POLL_SEC * 1000 : hint > 0 ? Math.max(hint, 5) * 1000 : false;
    },
    gcTime: 0,
  });

  const status = query.data;
  useEffect(() => {
    // The server moved the owner to another step (for example back to payment): follow it.
    if (status && status.onboardingStep !== "submitted" && status.onboardingStep !== "done") {
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      router.replace(routeForStep(status.onboardingStep));
    }
    if (status?.onboardingStep === "done") void queryClient.invalidateQueries({ queryKey: ["me"] });
  }, [status, router, queryClient]);

  if (query.isPending) return <FlowPage title={t("title")}><ScreenState kind="loading" /></FlowPage>;
  if (query.isError || !status) {
    return (
      <FlowPage title={t("title")}>
        <ScreenState
          kind="error"
          description={errorText(query.error)}
          action={
            <Button variant="secondary" onClick={() => void query.refetch()}>
              {common("actions.retry")}
            </Button>
          }
        />
      </FlowPage>
    );
  }

  const view = viewOf(status);
  return (
    <FlowPage title={t("title")}>
      <section className="grid gap-3 rounded-lg border border-border p-4" data-view={view}>
        <StatusPill tone={TONES[view]} label={t(`${view}Title`)} />
        <p>{t(`${view}Body`)}</p>
        {status.payment ? (
          <p className="text-sm text-ink-muted">
            {t("submittedAt")}: {format.dateTime(new Date(status.payment.submittedAt), { dateStyle: "medium", timeStyle: "short" })}
          </p>
        ) : null}
        {/* Staff note is plain text from the server: rendered as text, never as HTML. */}
        {status.payment?.publicNote ? (
          <p>
            {t("note")}: {status.payment.publicNote}
          </p>
        ) : null}
      </section>
      {view === "approved" ? (
        <Button asChild size="field">
          <Link href="/">{t("toDashboard")}</Link>
        </Button>
      ) : null}
    </FlowPage>
  );
}

export function StatusStep() {
  const t = useTranslations("onboarding.status");
  return (
    <StepGuard step="submitted" title={t("title")}>
      {() => <StatusView />}
    </StepGuard>
  );
}
