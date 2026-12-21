import { withSerwist } from "@serwist/turbopack";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const config: NextConfig = {
  // Standalone output only for the Docker image (Dockerfile sets NEXT_OUTPUT). Elsewhere `next start` keeps working,
  // and Windows hosts never hit standalone's symlinks (they need Developer Mode).
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  poweredByHeader: false,
  // Production serves /api from the backend on the same host (Traefik). In dev, proxy it to API_URL instead.
  async rewrites() {
    const api = process.env.API_URL;
    return process.env.NODE_ENV === "development" && api
      ? [{ source: "/api/:path*", destination: `${api}/api/:path*` }]
      : [];
  },
};

export default withSerwist(withNextIntl(config));
