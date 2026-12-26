import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { BusinessStep } from "./business-step";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.business"))("title") };
}

// E14 PUT /api/v1/onboarding/business
export default function BusinessPage() {
  return <BusinessStep />;
}
