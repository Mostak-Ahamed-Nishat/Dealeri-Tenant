// Backend error envelope (D-028): { success: false, error: { code, messageKey, details?, requestId } }.
// Source: backend/src/core/errors/all-exceptions.filter.ts. The `code` is stable; copy lives in messages/*/errors.json.

export interface ValidationIssue {
  path: string;
  rule: string;
}

export interface ApiErrorDetails {
  attemptsLeft?: number;
  retryAfterSec?: number;
  reason?: string;
  currentStep?: string;
  errors?: ValidationIssue[];
}

/** `NETWORK` = the request never got an answer (offline, proxy down); `UNKNOWN` = answer we cannot read. */
export type ClientErrorCode = "NETWORK" | "UNKNOWN";

export class ApiError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    readonly details: ApiErrorDetails = {},
    readonly requestId?: string,
  ) {
    super(code);
    this.name = "ApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readDetails(raw: unknown): ApiErrorDetails {
  if (!isRecord(raw)) return {};
  const out: ApiErrorDetails = {};
  if (typeof raw.attemptsLeft === "number") out.attemptsLeft = raw.attemptsLeft;
  if (typeof raw.retryAfterSec === "number") out.retryAfterSec = raw.retryAfterSec;
  if (typeof raw.reason === "string") out.reason = raw.reason;
  if (typeof raw.currentStep === "string") out.currentStep = raw.currentStep;
  if (Array.isArray(raw.errors)) {
    out.errors = raw.errors.flatMap((e): ValidationIssue[] =>
      isRecord(e) && typeof e.path === "string" && typeof e.rule === "string" ? [{ path: e.path, rule: e.rule }] : [],
    );
  }
  return out;
}

/** Turns a failed response body into a typed error. Anything that is not the envelope becomes `UNKNOWN`. */
export function parseApiError(status: number, body: unknown): ApiError {
  const error = isRecord(body) && isRecord(body.error) ? body.error : null;
  if (!error || typeof error.code !== "string") return new ApiError("UNKNOWN", status);
  const requestId = typeof error.requestId === "string" ? error.requestId : undefined;
  return new ApiError(error.code, status, readDetails(error.details), requestId);
}

export const networkError = () => new ApiError("NETWORK", 0);

// Codes that have their own Bangla/English message in messages/*/errors.json (keep in sync with that file).
const KNOWN_CODES = new Set([
  "VALIDATION_FAILED",
  "UNAUTHENTICATED",
  "FORBIDDEN",
  "NOT_FOUND",
  "CONFLICT",
  "RATE_LIMITED",
  "SERVICE_UNAVAILABLE",
  "INTERNAL",
  "CAPTCHA_FAILED",
  "AUTH_OTP_INVALID",
  "AUTH_OTP_EXPIRED",
  "AUTH_OTP_LOCKED",
  "AUTH_OTP_RESEND_LIMIT",
  "AUTH_SIGNUP_EXPIRED",
  "IDEMPOTENCY_KEY_REUSED",
  "IDEMPOTENCY_IN_PROGRESS",
  "ONBOARDING_STEP_INVALID",
  "PLAN_NOT_AVAILABLE",
  "PAYMENT_TRXID_DUPLICATE",
  "PAYMENT_SUBMISSION_LOCKED",
  "TENANT_FROZEN",
  "NETWORK",
]);

/** Key inside the `errors` message namespace for this error. Refines a few codes by `details.reason`. */
export function errorMessageKey(err: ApiError): string {
  const { code, details } = err;
  if (code === "AUTH_SIGNUP_EXPIRED" && details.reason === "completed") return "AUTH_SIGNUP_COMPLETED";
  if (code === "SERVICE_UNAVAILABLE" && details.reason === "billing_mode_unavailable") return "BILLING_MODE_UNAVAILABLE";
  if (code === "PAYMENT_SUBMISSION_LOCKED") {
    if (details.reason === "duplicate_lock") return "PAYMENT_LOCKED_DUPLICATE";
    if (details.reason === "daily_cap" || details.reason === "lifetime_cap") return "PAYMENT_LOCKED_CAP";
  }
  return KNOWN_CODES.has(code) ? code : "UNKNOWN";
}

/** Field → rule id from a `VALIDATION_FAILED` error (first rule per path). Never contains submitted values. */
export function fieldIssues(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || err.code !== "VALIDATION_FAILED") return {};
  const out: Record<string, string> = {};
  for (const issue of err.details.errors ?? []) out[issue.path] ??= issue.rule;
  return out;
}
