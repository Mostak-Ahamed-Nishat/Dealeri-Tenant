import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlanStep } from "./plan-step";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.plan"))("title") };
}

// E15 GET /api/v1/onboarding/plans, E16 POST /api/v1/onboarding/subscription
export default function PlanPage() {
  return <PlanStep />;
}
