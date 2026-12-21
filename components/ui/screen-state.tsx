import { CircleAlert, CreditCard, Inbox, ShieldOff, WifiOff, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Every screen handles these states (docs/04 §7). The loading state is a skeleton, never a spinner-only page.
export type ScreenStateKind = "empty" | "loading" | "error" | "no-access" | "blocked" | "offline";

interface ScreenStateProps {
  kind: ScreenStateKind;
  /** Overrides the generic copy; empty states should always pass a specific title. */
  title?: string;
  description?: string;
  /** Who to ask for access (no-access state). */
  contact?: string;
  action?: ReactNode;
  className?: string;
}

const icons: Record<Exclude<ScreenStateKind, "loading">, { icon: LucideIcon; color: string }> = {
  empty: { icon: Inbox, color: "text-ink-muted" },
  error: { icon: CircleAlert, color: "text-danger-text" },
  "no-access": { icon: ShieldOff, color: "text-ink-muted" },
  blocked: { icon: CreditCard, color: "text-warning-icon" },
  offline: { icon: WifiOff, color: "text-ink-muted" },
};

export function ScreenState({ kind, title, description, contact, action, className }: ScreenStateProps) {
  const t = useTranslations("ui.states");

  if (kind === "loading") {
    return (
      <div data-slot="screen-state" data-kind={kind} role="status" className={cn("grid gap-3", className)}>
        <span className="sr-only">{t("loading")}</span>
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  const copy = {
    empty: { title: t("emptyTitle"), body: undefined },
    error: { title: t("errorTitle"), body: t("errorBody") },
    "no-access": { title: t("noAccessTitle"), body: t("noAccessBody", { contact: contact ?? "" }) },
    blocked: { title: t("blockedTitle"), body: t("blockedBody") },
    offline: { title: t("offlineTitle"), body: t("offlineBody") },
  }[kind];
  const { icon: Icon, color } = icons[kind];

  return (
    <div
      data-slot="screen-state"
      data-kind={kind}
      role={kind === "error" ? "alert" : undefined}
      className={cn(
        "flex flex-col items-center gap-3 rounded-lg border border-border px-6 py-10 text-center",
        className,
      )}
    >
      <Icon aria-hidden className={cn("size-8", color)} />
      <p className="text-lg font-semibold text-ink">{title ?? copy.title}</p>
      {(description ?? copy.body) ? <p className="max-w-prose text-ink-muted">{description ?? copy.body}</p> : null}
      {action}
    </div>
  );
}
