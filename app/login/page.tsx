import { LogIn } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/ui/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("ui.login"))("title") };
}

// Route reserved for Module 1 (auth), which replaces this page with the real form.
export default async function LoginPage() {
  const t = await getTranslations("ui.login");
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 px-4">
      <h1 className="text-2xl font-semibold text-ink">{t("title")}</h1>
      <EmptyState icon={LogIn} title={t("title")} description={t("body")} />
    </main>
  );
}
