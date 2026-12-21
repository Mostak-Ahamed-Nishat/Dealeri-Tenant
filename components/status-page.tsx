import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/page-header";
import { StatusPill } from "@/components/ui/status-pill";
import type { ApiHealth } from "@/lib/api-health";

interface StatusPageProps {
  app: string;
  address: string;
  api: ApiHealth;
}

// Placeholder home until Module 1: proves the app runs on its own, with or without the API.
export async function StatusPage({ app, address, api }: StatusPageProps) {
  const t = await getTranslations("ui.statusPage");
  const apiDetail = {
    ok: () => t("apiOk", { url: api.state === "missing" ? "" : api.url }),
    unexpected: () => t("apiBad", { url: api.state === "missing" ? "" : api.url }),
    down: () => t("apiDown", { url: api.state === "missing" ? "" : api.url }),
    missing: () => t("apiMissing"),
  }[api.state]();

  const checks = [
    { name: t("nextjs"), ok: true, detail: t("running") },
    { name: t("api"), ok: api.state === "ok", detail: apiDetail },
  ];

  return (
    <div className="mx-auto grid max-w-2xl gap-6">
      <div>
        <p className="text-sm tracking-wide text-ink-muted uppercase">{t("eyebrow", { address })}</p>
        <PageHeader title={t("title", { app })} description={t("subtitle")} />
      </div>
      <ul className="grid gap-3">
        {checks.map((c) => (
          <li
            key={c.name}
            className="flex flex-col gap-2 rounded-lg border border-border p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-semibold text-ink">{c.name}</p>
              <p className="text-ink-muted">{c.detail}</p>
            </div>
            <StatusPill tone={c.ok ? "success" : "warning"} label={c.ok ? t("running") : t("unavailable")} />
          </li>
        ))}
      </ul>
    </div>
  );
}
