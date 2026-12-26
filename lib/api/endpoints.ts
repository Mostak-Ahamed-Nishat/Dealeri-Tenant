import { createApiClient } from "./client";
import { retryOnNetworkError, unwrap } from "./call";
import { ApiError, networkError } from "./errors";
import { getTurnstileToken } from "./turnstile";
import type {
  BusinessBody,
  BusinessResponse,
  Me,
  OnboardingPlansResponse,
  OnboardingStatus,
  PlansResponse,
  SelectSubscriptionBody,
  SelectSubscriptionResponse,
  SignupOtpResponse,
  SignupStartBody,
  SubmitPaymentBody,
  SubmitPaymentResponse,
} from "./types";

// One function per backend endpoint (contracts/tenant-api.md). Paths and bodies are checked against schema.d.ts.
// Created per call: the client reads window/API_URL when built, so it must run in the browser.
const client = () => createApiClient();

export function getPublicPlans(): Promise<PlansResponse> {
  return unwrap(client().GET("/api/v1/public/plans"));
}

/** E2. A retry sends the SAME key with a FRESH captcha token. */
export function signupStart(body: SignupStartBody, idempotencyKey: string): Promise<SignupOtpResponse> {
  return retryOnNetworkError(async () =>
    unwrap(
      client().POST("/api/v1/auth/signup/start", {
        params: {
          header: { "Idempotency-Key": idempotencyKey, "x-turnstile-token": await getTurnstileToken() },
        },
        body,
      }),
    ),
  );
}

/** E3 */
export function signupResend(): Promise<SignupOtpResponse> {
  return unwrap(client().POST("/api/v1/auth/signup/resend"));
}

/** E4. Sets the session cookie; the body is the /me payload. */
export function signupVerify(otp: string): Promise<Me> {
  return unwrap(client().POST("/api/v1/auth/signup/verify", { body: { otp } }));
}

/** E13. `null` when there is no session. */
export async function getMe(): Promise<Me | null> {
  try {
    return await unwrap(client().GET("/api/v1/me"));
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) return null;
    throw err;
  }
}

/** E14 */
export function saveBusiness(body: BusinessBody): Promise<BusinessResponse> {
  return unwrap(client().PUT("/api/v1/onboarding/business", { body }));
}

/** E15 */
export function getOnboardingPlans(): Promise<OnboardingPlansResponse> {
  return unwrap(client().GET("/api/v1/onboarding/plans"));
}

/** E16. Only planId + period go up; the server picks the price. */
export function selectSubscription(
  body: SelectSubscriptionBody,
  idempotencyKey: string,
): Promise<SelectSubscriptionResponse> {
  return retryOnNetworkError(() =>
    unwrap(
      client().POST("/api/v1/onboarding/subscription", { params: { header: { "Idempotency-Key": idempotencyKey } }, body }),
    ),
  );
}

/** E17 (manual_trxid mode only) */
export function submitPayment(body: SubmitPaymentBody, idempotencyKey: string): Promise<SubmitPaymentResponse> {
  return retryOnNetworkError(() =>
    unwrap(
      client().POST("/api/v1/onboarding/payments", { params: { header: { "Idempotency-Key": idempotencyKey } }, body }),
    ),
  );
}

export type StatusResult =
  | { notModified: true }
  | { notModified: false; status: OnboardingStatus; etag: string | null };

/** E18. The response is no-store, so the caller remembers the ETag and sends it back; 304 = nothing changed. */
export async function getOnboardingStatus(etag?: string | null): Promise<StatusResult> {
  let result: Awaited<ReturnType<ReturnType<typeof client>["GET"]>>;
  try {
    result = await client().GET("/api/v1/onboarding/status", { headers: etag ? { "If-None-Match": etag } : {} });
  } catch {
    throw networkError();
  }
  if (result.response.status === 304) return { notModified: true };
  const status = await unwrap<OnboardingStatus>(Promise.resolve(result as never));
  return { notModified: false, status, etag: result.response.headers.get("etag") };
}
