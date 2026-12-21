"use client";

import {
  BookOpen,
  Boxes,
  ChartColumn,
  ClipboardList,
  House,
  Menu,
  Package,
  Receipt,
  Settings,
  ShoppingCart,
  Store,
  Truck,
  Users,
  Wallet,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { OfflineBanner } from "@/components/ui/offline-banner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavIcon, NavItem } from "@/lib/nav";
import { cn } from "@/lib/utils";

const ICONS: Record<NavIcon, LucideIcon> = {
  house: House,
  cart: ShoppingCart,
  truck: Truck,
  "wallet-cards": WalletCards,
  boxes: Boxes,
  clipboard: ClipboardList,
  store: Store,
  package: Package,
  book: BookOpen,
  receipt: Receipt,
  chart: ChartColumn,
  wallet: Wallet,
  users: Users,
  settings: Settings,
};

function Logo() {
  const t = useTranslations("common");
  return (
    <span className="inline-flex items-center gap-2 text-lg font-bold text-ink">
      <span
        aria-hidden
        className="inline-flex size-8 items-center justify-center rounded-sm bg-primary text-sm text-primary-foreground"
      >
        D
      </span>
      {t("appName")}
    </span>
  );
}

function NavLink({ item, active, compact = false }: { item: NavItem; active: boolean; compact?: boolean }) {
  const t = useTranslations("shell.nav");
  const Icon = ICONS[item.icon];
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      className={cn(
        compact
          ? "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs"
          : "relative flex h-11 items-center gap-3 rounded-sm px-3 text-[15px]",
        "text-ink-muted hover:bg-surface hover:text-ink",
        active && "font-semibold text-primary-text",
        active && compact && "bg-primary-soft",
        active &&
          !compact &&
          "bg-primary-soft before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-brand",
      )}
    >
      <Icon aria-hidden className={cn("size-5 shrink-0", active && "text-primary-text")} />
      <span className="truncate">{t(item.key)}</span>
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

interface AppShellProps {
  items: NavItem[];
  children: ReactNode;
}

// Desktop: sidebar. Mobile: bottom tab bar (<=4 tabs + "More" sheet with the full menu and settings). docs/04 §5.
export function AppShell({ items, children }: AppShellProps) {
  const t = useTranslations("shell");
  const pathname = usePathname();
  const tabs = items.filter((i) => i.tab).slice(0, 4);

  return (
    <div className="min-h-dvh bg-background md:flex">
      <a
        href="#main"
        className="sr-only z-50 rounded-sm bg-background px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        {t("skipToContent")}
      </a>

      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-background md:flex">
        <div className="flex h-16 items-center px-4">
          <Logo />
        </div>
        <nav aria-label={t("mainNav")} className="flex-1 overflow-y-auto px-2">
          <ul className="grid gap-1">
            {items.map((item) => (
              <li key={item.key}>
                <NavLink item={item} active={isActive(pathname, item.href)} />
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid gap-2 border-t border-border p-3">
          <ThemeToggle />
          <LocaleSwitcher />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center border-b border-border px-4 md:hidden">
          <Logo />
        </header>
        <OfflineBanner />
        <main id="main" className="flex-1 px-4 py-6 pb-24 md:px-8 md:pb-8">
          {children}
        </main>
      </div>

      <nav
        aria-label={t("mainNav")}
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {tabs.map((item) => (
          <NavLink key={item.key} item={item} active={isActive(pathname, item.href)} compact />
        ))}
        <Sheet>
          <SheetTrigger className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-xs text-ink-muted hover:text-ink">
            <Menu aria-hidden className="size-5" />
            {t("nav.more")}
          </SheetTrigger>
          <SheetContent side="bottom" closeLabel={t("nav.more")} className="max-h-[85dvh] rounded-t-xl">
            <SheetHeader>
              <SheetTitle>{t("mainNav")}</SheetTitle>
            </SheetHeader>
            <ul className="grid gap-1 overflow-y-auto px-4">
              {items.map((item) => (
                <li key={item.key}>
                  <NavLink item={item} active={isActive(pathname, item.href)} />
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2 border-t border-border p-4">
              <ThemeToggle />
              <LocaleSwitcher />
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </div>
  );
}
