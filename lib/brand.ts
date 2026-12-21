// The only place hex values may appear outside styles/tokens.css: the web manifest, <meta name="theme-color">
// and generated icons cannot read CSS variables. Keep in sync with docs/04 §2.
export const BRAND = {
  name: "Dealeri",
  shortName: "Dealeri",
  latinName: "Dealeri",
  primary: "#028239",
  accent: "#029943",
  ink: "#010e26",
  bgLight: "#ffffff",
  bgDark: "#070d18",
} as const;
