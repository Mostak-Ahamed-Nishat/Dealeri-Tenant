"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ApiError, errorMessageKey, fieldIssues } from "@/lib/api/errors";
import { routeForStep } from "@/lib/onboarding-routes";
import type { OnboardingStep } from "@/lib/api/types";

/** API error -> Bangla/English sentence (by error code). Never shows server text; never includes submitted values. */
export function useApiErrorText() {
  const t = useTranslations("errors");
  return (err: unknown): string => {
    const apiErr = err instanceof ApiError ? err : new ApiError("UNKNOWN", 0);
    const key = errorMessageKey(apiErr) as Parameters<typeof t>[0];
    return t(key, { attemptsLeft: apiErr.details.attemptsLeft ?? 0, seconds: apiErr.details.retryAfterSec ?? 0 });
  };
}

/** VALIDATION_FAILED -> { fieldPath: sentence }. Unknown rule ids fall back to a generic sentence. */
export function useFieldErrorText() {
  const t = useTranslations("errors.rules");
  return (err: unknown): Record<string, string> => {
    const out: Record<string, string> = {};
    for (const [path, rule] of Object.entries(fieldIssues(err))) {
      out[path] = t.has(rule as never) ? t(rule as never) : t("invalid");
    }
    return out;
  };
}

/** ONBOARDING_STEP_INVALID carries details.currentStep: refresh /me and go to that step's page. Returns true if handled. */
export function useStepRedirect() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return (err: unknown): boolean => {
    if (!(err instanceof ApiError) || err.code !== "ONBOARDING_STEP_INVALID") return false;
    void queryClient.invalidateQueries({ queryKey: ["me"] });
    const step = err.details.currentStep as OnboardingStep | undefined;
    if (step) router.replace(routeForStep(step));
    return true;
  };
}
