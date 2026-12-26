import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PublicPlans } from "./public-plans";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.plans"))("title") };
}

// E1 GET /api/v1/public/plans (public, no session)
export default function PlansPage() {
  return <PublicPlans />;
}
