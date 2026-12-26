"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, type ReactNode } from "react";
import { FlowPage } from "@/components/flow/flow-page";
import { Button } from "@/components/ui/button";
import { ScreenState } from "@/components/ui/screen-state";
import { getMe } from "@/lib/api/endpoints";
import type { Me, OnboardingStep } from "@/lib/api/types";
import { routeForStep } from "@/lib/onboarding-routes";

// The session lives in an httpOnly cookie; /me is the only way to learn who we are (permissions and step come from it).
export function useMe() {
  return useQuery({ queryKey: ["me"], queryFn: getMe, staleTime: 0, retry: 1 });
}

interface StepGuardProps {
  /** The one onboarding step this page is for. Any other step redirects to that step's page. */
  step: OnboardingStep;
  title: string;
  children: (me: Me) => ReactNode;
}

export function StepGuard({ step, title, children }: StepGuardProps) {
  const router = useRouter();
  const t = useTranslations("common");
  const query = useMe();
  const me = query.data;
  const current = me?.tenant?.onboardingStep;
  const redirectTo = me === null ? "/signup" : current && current !== step ? routeForStep(current) : null;

  useEffect(() => {
    if (redirectTo) router.replace(redirectTo);
  }, [redirectTo, router]);

  if (query.isError) {
    return (
      <FlowPage title={title}>
        <ScreenState
          kind="error"
          action={
            <Button variant="secondary" onClick={() => void query.refetch()}>
              {t("actions.retry")}
            </Button>
          }
        />
      </FlowPage>
    );
  }
  if (!me || redirectTo) {
    return (
      <FlowPage title={title}>
        <ScreenState kind="loading" />
      </FlowPage>
    );
  }
  if (!me.tenant) {
    return (
      <FlowPage title={title}>
        <ScreenState kind="no-access" contact="support" />
      </FlowPage>
    );
  }
  return <>{children(me)}</>;
}
