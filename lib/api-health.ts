import { createApiClient } from "@/lib/api/client";

export type ApiHealth =
  | { state: "ok"; url: string }
  | { state: "unexpected"; url: string }
  | { state: "down"; url: string }
  | { state: "missing" };

// The page must render even when the API is down or not configured: frontend work never depends on the backend running.
export async function checkApi(): Promise<ApiHealth> {
  const url = process.env.API_URL;
  if (!url) return { state: "missing" };
  try {
    const { data, response } = await createApiClient(url).GET("/api/health", {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    return response.ok && data?.status === "ok" ? { state: "ok", url } : { state: "unexpected", url };
  } catch {
    return { state: "down", url };
  }
}
