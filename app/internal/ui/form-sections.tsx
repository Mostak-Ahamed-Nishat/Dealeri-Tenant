"use client";

import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MoneyText } from "@/components/ui/money-text";
import { QuantityInput } from "@/components/ui/quantity-input";
import { SearchableSelect } from "@/components/ui/searchable-select";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatQuantity } from "@/lib/format";
import { KitSection } from "./kit-section";

const TOKENS = [
  "ink",
  "ink-muted",
  "bg",
  "surface",
  "border",
  "border-strong",
  "primary",
  "primary-hover",
  "primary-text",
  "primary-soft",
  "accent",
  "secondary-border",
  "success-text",
  "warning-text",
  "warning-icon",
  "danger-text",
  "danger-fill",
  "info-text",
];

const SHOPS = [
  { value: "s1", label: "রহিম স্টোর", keywords: ["Rahim Store"] },
  { value: "s2", label: "করিম ট্রেডার্স", keywords: ["Karim Traders"] },
  { value: "s3", label: "মায়ের দোয়া জেনারেল স্টোর", keywords: ["Mayer Doa"] },
];

export function FormSections() {
  const t = useTranslations("ui.kit");
  const tq = useTranslations("ui.quantity");
  const [area, setArea] = useState<string>();
  const [shop, setShop] = useState<string>();
  const [date, setDate] = useState<Date>();
  const [qty, setQty] = useState(53);

  return (
    <>
      <KitSection id="tokens" title={t("sections.tokens")}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {TOKENS.map((name) => (
            <li key={name} className="grid gap-1 text-sm">
              <span className="h-12 rounded-sm border border-border" style={{ background: `var(--${name})` }} />
              <code className="text-ink-muted">{name}</code>
            </li>
          ))}
        </ul>
      </KitSection>

      <KitSection id="buttons" title={t("sections.buttons")}>
        <div className="flex flex-wrap items-center gap-3">
          <Button>
            <Plus aria-hidden />
            {t("sample.primary")}
          </Button>
          <Button variant="secondary">{t("sample.secondary")}</Button>
          <Button variant="ghost">{t("sample.ghost")}</Button>
          <Button variant="danger">
            <Trash2 aria-hidden />
            {t("sample.danger")}
          </Button>
          <Button variant="link">{t("sample.link")}</Button>
          <Button disabled>{t("sample.primary")}</Button>
          <Button variant="secondary" size="icon" aria-label={t("sample.primary")}>
            <Plus aria-hidden />
          </Button>
        </div>
        <div className="max-w-sm">
          <Button size="field">{t("sample.field")}</Button>
        </div>
      </KitSection>

      <KitSection id="inputs" title={t("sections.inputs")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="kit-name">{t("sample.name")}</Label>
            <Input id="kit-name" placeholder={t("sample.namePlaceholder")} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="kit-area">{t("sample.area")}</Label>
            <Select value={area} onValueChange={setArea}>
              <SelectTrigger id="kit-area" className="w-full">
                <SelectValue placeholder={t("sample.area")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="mirpur">মিরপুর</SelectItem>
                <SelectItem value="uttara">উত্তরা</SelectItem>
                <SelectItem value="savar">সাভার</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="kit-shop">{t("sample.shop")}</Label>
            <SearchableSelect id="kit-shop" options={SHOPS} value={shop} onValueChange={setShop} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="kit-date">{t("sample.date")}</Label>
            <DatePicker id="kit-date" value={date} onChange={setDate} />
          </div>
          <div className="grid gap-2 sm:col-span-2 sm:max-w-sm">
            <span className="text-sm font-medium text-ink">{t("sample.quantity")}</span>
            <QuantityInput value={qty} onChange={setQty} unitsPerPack={24} />
          </div>
        </div>
      </KitSection>

      <KitSection id="money" title={t("sections.money")}>
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
          <MoneyText value="1234550" size="xl" />
          <MoneyText value="98765432100" size="lg" />
          <MoneyText value={250000} tone="positive" />
          <MoneyText value={-45050} tone="auto" />
          <MoneyText value={0} size="sm" />
          <span className="tabular text-lg text-ink">
            {formatQuantity(qty, 24, { pack: tq("carton"), unit: tq("piece") })}
          </span>
        </div>
      </KitSection>
    </>
  );
}
