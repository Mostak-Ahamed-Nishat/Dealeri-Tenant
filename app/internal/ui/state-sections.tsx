"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CorrectionBanner } from "@/components/ui/correction-banner";
import { FilterChips, type FilterChip } from "@/components/ui/filter-chips";
import { MoneyText } from "@/components/ui/money-text";
import { OfflineBanner } from "@/components/ui/offline-banner";
import { PageHeader } from "@/components/ui/page-header";
import { PrintLayout } from "@/components/ui/print-layout";
import { ScreenState } from "@/components/ui/screen-state";
import { StickyBar } from "@/components/ui/sticky-bar";
import { KitSection } from "./kit-section";

export function StateSections() {
  const t = useTranslations("ui.kit");
  const tc = useTranslations("common.actions");
  const [chips, setChips] = useState<FilterChip[]>(() => [
    { key: "area", label: t("sample.filterArea") },
    { key: "status", label: t("sample.filterStatus") },
  ]);

  return (
    <>
      <KitSection id="feedback" title={t("sections.feedback")}>
        <CorrectionBanner action={<Button variant="secondary">{tc("correct")}</Button>} />
        <div className="overflow-hidden rounded-lg border border-border">
          <OfflineBanner forceVisible className="border-b-0" />
        </div>
        <FilterChips
          chips={chips}
          onRemove={(key) => setChips((all) => all.filter((c) => c.key !== key))}
          onClearAll={() => setChips([])}
        />
      </KitSection>

      <KitSection id="states" title={t("sections.states")}>
        <div className="grid gap-4 md:grid-cols-2">
          <ScreenState kind="empty" title={t("sample.emptyShops")} />
          <ScreenState kind="loading" />
          <ScreenState kind="error" action={<Button variant="secondary">{tc("retry")}</Button>} />
          <ScreenState kind="no-access" contact={t("sample.contact")} />
          <ScreenState kind="blocked" />
          <ScreenState kind="offline" />
        </div>
      </KitSection>

      <KitSection id="layout" title={t("sections.layout")}>
        <PageHeader
          title={t("sample.pageTitle")}
          description={t("sample.pageDescription")}
          actions={<Button>{t("sample.primary")}</Button>}
        />
        <div className="overflow-hidden rounded-lg border border-border">
          <div className="h-24 bg-surface" />
          <StickyBar className="justify-between">
            <span className="grid">
              <span className="text-sm text-ink-muted">{t("sample.stickyTotal")}</span>
              <MoneyText value="1234550" size="lg" />
            </span>
            <Button size="field" className="w-auto">
              {t("sample.field")}
            </Button>
          </StickyBar>
        </div>
        <PrintLayout title={t("sample.printTitle")} meta="ORD-1043 · 18 Dec 2026">
          <div className="flex items-center justify-between">
            <span className="text-ink">Rahim Store</span>
            <MoneyText value="1234550" />
          </div>
        </PrintLayout>
      </KitSection>
    </>
  );
}
