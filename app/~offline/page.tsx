import { WifiOff } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { EmptyState } from "@/components/ui/empty-state";

export const dynamic = "force-static";

// Precached by the service worker; shown when a page is opened without a connection.
export default async function OfflinePage() {
  const t = await getTranslations("ui.offline");
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center px-4">
      <EmptyState icon={WifiOff} title={t("pageTitle")} description={t("pageBody")} />
    </main>
  );
}
