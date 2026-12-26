import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { StatusStep } from "./status-step";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.status"))("title") };
}

// E18 GET /api/v1/onboarding/status (polled with If-None-Match)
export default function StatusPage() {
  return <StatusStep />;
}
