// The OTP timers (timestamps only, nothing secret) survive a reload of the verify page in sessionStorage.
// The phone, code and password are never stored. If missing, the server still enforces the cooldown (RATE_LIMITED).
const KEY = "dealeri.signup.timers";

export interface SignupTimers {
  otpExpiresAt: string;
  resendAvailableAt: string;
}

export function saveSignupTimers(timers: SignupTimers): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ otpExpiresAt: timers.otpExpiresAt, resendAvailableAt: timers.resendAvailableAt }));
  } catch {
    /* storage blocked: the page still works, the countdown just starts empty */
  }
}

export function loadSignupTimers(): SignupTimers | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const p = parsed as Partial<SignupTimers>;
    return typeof p.otpExpiresAt === "string" && typeof p.resendAvailableAt === "string"
      ? { otpExpiresAt: p.otpExpiresAt, resendAvailableAt: p.resendAvailableAt }
      : null;
  } catch {
    return null;
  }
}

export function clearSignupTimers(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Whole seconds left until `iso` (0 when passed or unparsable). */
export function secondsUntil(iso: string | undefined, nowMs: number): number {
  if (!iso) return 0;
  const at = Date.parse(iso);
  return Number.isNaN(at) ? 0 : Math.max(0, Math.ceil((at - nowMs) / 1000));
}
