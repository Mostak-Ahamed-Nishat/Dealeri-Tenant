import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { FlowPage } from "@/components/flow/flow-page";
import { VerifyForm } from "./verify-form";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.verify"))("title") };
}

// E4 POST /api/v1/auth/signup/verify, E3 POST /api/v1/auth/signup/resend
export default async function VerifyPage() {
  const t = await getTranslations("onboarding.verify");
  return (
    <FlowPage title={t("title")} description={t("description")}>
      <VerifyForm />
    </FlowPage>
  );
}
