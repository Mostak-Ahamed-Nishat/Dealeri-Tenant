import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

const HEX = "/^#(?:[0-9a-fA-F]{3}){1,2}(?:[0-9a-fA-F]{2})?$/";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      // docs/04 §10: colours come from tokens only.
      "no-restricted-syntax": [
        "error",
        { selector: `Literal[value=${HEX}]`, message: "Use a design token (styles/tokens.css), not a hex colour." },
        {
          selector: "CallExpression[callee.name=/^(alert|confirm|prompt)$/]",
          message: "Native dialogs are forbidden; use ConfirmDialog.",
        },
        {
          selector: "MemberExpression[object.name='window'][property.name=/^(alert|confirm|prompt)$/]",
          message: "Native dialogs are forbidden; use ConfirmDialog.",
        },
      ],
    },
  },
  // The manifest, theme-color meta and generated icons cannot read CSS variables.
  { files: ["lib/brand.ts"], rules: { "no-restricted-syntax": "off" } },
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "next-env.d.ts",
    "lib/api/schema.d.ts",
    "public/**",
    ".specify/**",
    ".claude/**",
    "specs/**",
  ]),
]);
