import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/ui/page-header";
import { PREVIEW_NAV_ITEMS } from "@/lib/nav";
import { DataSections } from "./data-sections";
import { FormSections } from "./form-sections";
import { StateSections } from "./state-sections";

// Read at request time so one image can enable it on staging without a rebuild.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "UI kit" };

export default async function InternalUiPage() {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_INTERNAL_UI !== "true") notFound();
  const t = await getTranslations("ui.kit");

  return (
    <AppShell items={PREVIEW_NAV_ITEMS}>
      <div className="mx-auto grid max-w-5xl gap-10">
        <PageHeader title={t("title")} description={t("subtitle")} />
        <FormSections />
        <DataSections />
        <StateSections />
      </div>
    </AppShell>
  );
}
