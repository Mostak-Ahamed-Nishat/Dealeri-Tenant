"use client";

import { Ellipsis, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { DataColumn } from "@/components/ui/data-table";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EmptyState } from "@/components/ui/empty-state";
import { MoneyText } from "@/components/ui/money-text";
import { ResponsiveList } from "@/components/ui/responsive-list";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { StatusPill, type StatusTone } from "@/components/ui/status-pill";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KitSection } from "./kit-section";

interface ShopRow {
  id: string;
  name: string;
  area: string;
  duePoisha: string;
  status: { tone: StatusTone; key: "paid" | "due" | "cancelled" | "pending" | "draft" };
}

const ROWS: ShopRow[] = [
  { id: "1", name: "রহিম স্টোর", area: "মিরপুর", duePoisha: "0", status: { tone: "success", key: "paid" } },
  { id: "2", name: "করিম ট্রেডার্স", area: "উত্তরা", duePoisha: "1250000", status: { tone: "warning", key: "due" } },
  { id: "3", name: "মায়ের দোয়া স্টোর", area: "সাভার", duePoisha: "48050", status: { tone: "info", key: "pending" } },
  { id: "4", name: "নিউ বাজার", area: "মিরপুর", duePoisha: "0", status: { tone: "danger", key: "cancelled" } },
];

export function DataSections() {
  const t = useTranslations("ui.kit");
  const tc = useTranslations("common.actions");

  const columns: DataColumn<ShopRow>[] = [
    { key: "name", header: t("sample.colShop"), cell: (r) => r.name },
    { key: "area", header: t("sample.colArea"), cell: (r) => r.area },
    { key: "due", header: t("sample.colDue"), align: "end", cell: (r) => <MoneyText value={r.duePoisha} /> },
    {
      key: "status",
      header: t("sample.colStatus"),
      cell: (r) => <StatusPill tone={r.status.tone} label={t(`sample.${r.status.key}`)} />,
    },
  ];

  return (
    <>
      <KitSection id="status" title={t("sections.status")}>
        <div className="flex flex-wrap gap-3">
          <StatusPill tone="success" label={t("sample.paid")} />
          <StatusPill tone="warning" label={t("sample.due")} />
          <StatusPill tone="danger" label={t("sample.cancelled")} />
          <StatusPill tone="info" label={t("sample.pending")} />
          <StatusPill tone="neutral" label={t("sample.draft")} />
        </div>
      </KitSection>

      <KitSection id="overlays" title={t("sections.overlays")}>
        <div className="flex flex-wrap gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">{t("sample.openModal")}</Button>
            </DialogTrigger>
            <DialogContent closeLabel={tc("close")}>
              <DialogHeader>
                <DialogTitle>{t("sample.modalTitle")}</DialogTitle>
                <DialogDescription>{t("sample.modalBody")}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="secondary">{tc("cancel")}</Button>
                </DialogClose>
                <Button>{tc("save")}</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary">
                <SlidersHorizontal aria-hidden />
                {t("sample.openSheet")}
              </Button>
            </SheetTrigger>
            <SheetContent closeLabel={tc("close")}>
              <SheetHeader>
                <SheetTitle>{t("sample.sheetTitle")}</SheetTitle>
                <SheetDescription>{t("sample.pageDescription")}</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="icon" aria-label={t("sample.openMenu")}>
                <Ellipsis aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>
                <Pencil aria-hidden />
                {tc("correct")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 aria-hidden />
                {tc("delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ConfirmDialog
            trigger={<Button variant="danger">{t("sample.deleteShop")}</Button>}
            title={t("sample.deleteTitle")}
            description={t("sample.deleteBody")}
            confirmLabel={tc("delete")}
            confirmWord={t("sample.confirmWord")}
            onConfirm={() => undefined}
          />
        </div>
      </KitSection>

      <KitSection id="tabs" title={t("sections.tabs")}>
        <Tabs defaultValue="today">
          <TabsList>
            <TabsTrigger value="today">{t("sample.tabToday")}</TabsTrigger>
            <TabsTrigger value="week">{t("sample.tabWeek")}</TabsTrigger>
            <TabsTrigger value="month">{t("sample.tabMonth")}</TabsTrigger>
          </TabsList>
          <TabsContent value="today" className="text-ink-muted">
            {t("sample.tabTodayBody")}
          </TabsContent>
          <TabsContent value="week" className="text-ink-muted">
            {t("sample.tabWeekBody")}
          </TabsContent>
          <TabsContent value="month" className="text-ink-muted">
            {t("sample.tabMonthBody")}
          </TabsContent>
        </Tabs>
      </KitSection>

      <KitSection id="data" title={t("sections.data")}>
        <ResponsiveList
          caption={t("sample.pageTitle")}
          columns={columns}
          rows={ROWS}
          rowKey={(r) => r.id}
          empty={<EmptyState title={t("sample.emptyShops")} />}
          card={(r) => (
            <div className="grid gap-2">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">{r.name}</p>
                  <p className="text-sm text-ink-muted">{r.area}</p>
                </div>
                <StatusPill tone={r.status.tone} label={t(`sample.${r.status.key}`)} />
              </div>
              <MoneyText value={r.duePoisha} size="lg" />
            </div>
          )}
        />
        <ResponsiveList
          columns={columns}
          rows={[]}
          rowKey={(r) => r.id}
          card={() => null}
          empty={<EmptyState title={t("sample.emptyShops")} />}
        />
      </KitSection>
    </>
  );
}
