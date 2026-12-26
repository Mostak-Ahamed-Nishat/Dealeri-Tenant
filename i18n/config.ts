export const LOCALES = ["bn", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "bn";
// Private app: the locale lives in a cookie, not the URL (docs/03, plan decision 7).
export const LOCALE_COOKIE = "NEXT_LOCALE";
export const NAMESPACES = ["common", "shell", "ui", "errors", "onboarding"] as const;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
