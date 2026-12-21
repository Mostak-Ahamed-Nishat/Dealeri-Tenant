import createClient from "openapi-fetch";
import type { paths } from "./schema";

// Typed against the backend's OpenAPI (`pnpm api:types`). Browser calls are same-origin `/api/...`:
// proxied to API_URL in dev, routed by Traefik in production. Server components call API_URL directly.
export function createApiClient(baseUrl?: string) {
  const base = baseUrl ?? (typeof window === "undefined" ? (process.env.API_URL ?? "") : "");
  return createClient<paths>({ baseUrl: base, credentials: "include" });
}
