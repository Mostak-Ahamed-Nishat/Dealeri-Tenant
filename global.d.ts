import type common from "./messages/bn/common.json";
import type shell from "./messages/bn/shell.json";
import type ui from "./messages/bn/ui.json";
import type { Locale } from "./i18n/config";

// Bangla is the source of truth for message keys; `en` must have the same shape.
declare module "next-intl" {
  interface AppConfig {
    Locale: Locale;
    Messages: { common: typeof common; shell: typeof shell; ui: typeof ui };
  }
}
