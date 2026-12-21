import { AppShell } from "@/components/app-shell";
import { StatusPage } from "@/components/status-page";
import { checkApi } from "@/lib/api-health";
import { NAV_ITEMS } from "@/lib/nav";

export const dynamic = "force-dynamic";

// After login (Module 1) this becomes the permission-composed dashboard; for now it only proves the app runs.
export default async function HomePage() {
  const api = await checkApi();
  return (
    <AppShell items={NAV_ITEMS}>
      <StatusPage app="tenant" address="app.dealeri.com" api={api} />
    </AppShell>
  );
}
