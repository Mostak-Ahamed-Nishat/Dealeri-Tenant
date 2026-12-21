import { createSerwistRoute } from "@serwist/turbopack";

// Builds app/sw.ts with esbuild and serves it at /serwist/sw.js. A new build gets a new revision,
// so the precached offline page is refreshed on every deploy.
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: "app/sw.ts",
  additionalPrecacheEntries: [{ url: "/~offline", revision: crypto.randomUUID() }],
  useNativeEsbuild: true,
});
