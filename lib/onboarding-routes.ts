import type { OnboardingStep } from "@/lib/api/types";

// Where each server-reported onboarding step lives. The server is the authority on the current step.
export const STEP_ROUTES: Record<OnboardingStep, string> = {
  business_setup: "/onboarding/business",
  plan_selection: "/onboarding/plan",
  payment: "/onboarding/payment",
  submitted: "/onboarding/status",
  done: "/",
};

export function routeForStep(step: OnboardingStep): string {
  return STEP_ROUTES[step];
}
