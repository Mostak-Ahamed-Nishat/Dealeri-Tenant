// PLACEHOLDER for the real Cloudflare Turnstile widget (later task). The backend runs Turnstile in test mode locally
// and accepts any token starting with "pass". Never use this in production: it is not a captcha.
// A retry of the same request must send a fresh token, so this is async and called once per attempt.
export async function getTurnstileToken(): Promise<string> {
  return process.env.NEXT_PUBLIC_TURNSTILE_TEST_TOKEN ?? "pass-dev";
}

// Terms/privacy version the user accepts. The backend has no public endpoint for it yet (gap), so it comes from env;
// the default equals the backend platform setting `terms.currentVersion` default (settings.registry.ts).
export const TERMS_VERSION = process.env.NEXT_PUBLIC_TERMS_VERSION ?? "draft-2026-12";
