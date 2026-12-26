import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FlowPage } from "@/components/flow/flow-page";
import { SignupForm } from "./signup-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.signup"))("title") };
}

// E2 POST /api/v1/auth/signup/start
export default async function SignupPage() {
  const t = await getTranslations("onboarding.signup");
  return (
    <FlowPage title={t("title")} description={t("description")}>
      <SignupForm />
    </FlowPage>
  );
}
