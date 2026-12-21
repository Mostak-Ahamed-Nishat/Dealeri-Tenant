import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, NAMESPACES, isLocale } from "./config";

// One JSON file per namespace per locale (messages/<locale>/<namespace>.json). New modules add a namespace.
export default getRequestConfig(async () => {
  const stored = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(stored) ? stored : DEFAULT_LOCALE;
  const entries = await Promise.all(
    NAMESPACES.map(
      async (ns) =>
        [ns, (await import(`../messages/${locale}/${ns}.json`)).default as Record<string, unknown>] as const,
    ),
  );
  return { locale, messages: Object.fromEntries(entries), timeZone: "Asia/Dhaka" };
});
