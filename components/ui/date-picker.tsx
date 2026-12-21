"use client";

import { CalendarDays } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { bn, enUS } from "react-day-picker/locale";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  value: Date | undefined;
  onChange: (date: Date | undefined) => void;
  id?: string;
  "aria-label"?: string;
  disabled?: boolean;
  className?: string;
}

// Bangla month names with Latin digits (docs/04 §3). Business dates are Asia/Dhaka calendar days.
export function DatePicker({ value, onChange, id, disabled, className, ...aria }: DatePickerProps) {
  const t = useTranslations("ui.date");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const label = value
    ? new Intl.DateTimeFormat(locale === "bn" ? "bn-BD-u-nu-latn" : "en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Dhaka",
      }).format(value)
    : t("placeholder");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="secondary"
          aria-label={aria["aria-label"]}
          disabled={disabled}
          className={cn("w-full justify-start border-border font-normal", !value && "text-ink-muted", className)}
        >
          <CalendarDays aria-hidden className="text-ink-muted" />
          <span className="tabular">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            onChange(date);
            setOpen(false);
          }}
          locale={locale === "bn" ? bn : enUS}
          numerals="latn"
          autoFocus
        />
      </PopoverContent>
    </Popover>
  );
}
