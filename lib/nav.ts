export type NavKey =
  | "home"
  | "orders"
  | "delivery"
  | "settlement"
  | "inventory"
  | "purchase"
  | "shops"
  | "catalog"
  | "ledger"
  | "expense"
  | "reports"
  | "payroll"
  | "employees"
  | "settings";

// Icon names, not components: nav items cross the server → client boundary and must stay serialisable.
export type NavIcon =
  | "house"
  | "cart"
  | "truck"
  | "wallet-cards"
  | "boxes"
  | "clipboard"
  | "store"
  | "package"
  | "book"
  | "receipt"
  | "chart"
  | "wallet"
  | "users"
  | "settings";

export interface NavItem {
  key: NavKey;
  href: string;
  icon: NavIcon;
  /** Shown in the mobile bottom tab bar (max 4; the rest go under "More"). */
  tab?: boolean;
}

// Only routes that exist are listed. A module adds its item here when its first screen ships (permission-gated
// from GET /api/v1/me in Module 1 — never `role === "SR"` checks, docs/04 §8).
export const NAV_ITEMS: NavItem[] = [{ key: "home", href: "/", icon: "house", tab: true }];

// Roadmap order (docs/05). Used only by /internal/ui to preview the shell with a full menu.
export const PREVIEW_NAV_ITEMS: NavItem[] = [
  { key: "home", href: "#home", icon: "house", tab: true },
  { key: "orders", href: "#orders", icon: "cart", tab: true },
  { key: "delivery", href: "#delivery", icon: "truck", tab: true },
  { key: "settlement", href: "#settlement", icon: "wallet-cards", tab: true },
  { key: "inventory", href: "#inventory", icon: "boxes" },
  { key: "purchase", href: "#purchase", icon: "clipboard" },
  { key: "shops", href: "#shops", icon: "store" },
  { key: "catalog", href: "#catalog", icon: "package" },
  { key: "ledger", href: "#ledger", icon: "book" },
  { key: "expense", href: "#expense", icon: "receipt" },
  { key: "reports", href: "#reports", icon: "chart" },
  { key: "payroll", href: "#payroll", icon: "wallet" },
  { key: "employees", href: "#employees", icon: "users" },
  { key: "settings", href: "#settings", icon: "settings" },
];
