"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState, type FormEvent } from "react";
import { useMounted } from "@/hooks/use-mounted";
import { FormError, TextField } from "@/components/flow/field";
import { useApiErrorText } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { signupResend, signupVerify } from "@/lib/api/endpoints";
import { ApiError } from "@/lib/api/errors";
import { routeForStep } from "@/lib/onboarding-routes";
import { clearSignupTimers, loadSignupTimers, saveSignupTimers, secondsUntil } from "@/lib/signup-timers";

// The attempt itself cannot continue: only a fresh signup helps (or login, when the account already exists).
const DEAD_CODES = new Set(["AUTH_SIGNUP_EXPIRED", "AUTH_OTP_RESEND_LIMIT"]);

export function VerifyForm() {
  const t = useTranslations("onboarding.verify");
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorText = useApiErrorText();

  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dead, setDead] = useState<ApiError | null>(null);
  const mounted = useMounted();
  // A cooldown the server told us about (RATE_LIMITED, resend) wins over the one saved from the signup start.
  const [resendOverride, setResendOverride] = useState<string | undefined>(undefined);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // sessionStorage does not exist during server render, so it is read only once mounted.
  const resendAt = resendOverride ?? (mounted ? loadSignupTimers()?.resendAvailableAt : undefined);
  const wait = secondsUntil(resendAt, now);

  function fail(err: unknown) {
    setError(errorText(err));
    if (err instanceof ApiError && DEAD_CODES.has(err.code)) setDead(err);
    if (err instanceof ApiError && err.code === "RATE_LIMITED" && err.details.retryAfterSec) {
      setResendOverride(new Date(Date.now() + err.details.retryAfterSec * 1000).toISOString());
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const me = await signupVerify(code);
      clearSignupTimers();
      queryClient.setQueryData(["me"], me);
      router.replace(routeForStep(me.tenant?.onboardingStep ?? "business_setup"));
    } catch (err) {
      fail(err);
      setBusy(false);
    }
  }

  async function onResend() {
    if (resending || wait > 0) return;
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await signupResend();
      saveSignupTimers(res);
      setResendOverride(res.resendAvailableAt);
      setNow(Date.now());
      setCode("");
      setNotice(t("resent"));
    } catch (err) {
      fail(err);
    } finally {
      setResending(false);
    }
  }

  if (dead) {
    return (
      <div className="grid gap-4">
        <FormError message={error} />
        <Button asChild>
          <Link href="/signup">{t("restart")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <TextField
        id="otp"
        label={t("code")}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={12}
        required
      />
      <FormError message={error} />
      {notice ? <p role="status" className="text-success-text">{notice}</p> : null}
      <Button type="submit" size="field" disabled={busy || code.trim().length === 0}>
        {busy ? t("submitting") : t("submit")}
      </Button>
      <Button type="button" variant="secondary" onClick={onResend} disabled={resending || wait > 0}>
        {t("resend")}
      </Button>
      {wait > 0 ? <p className="text-sm text-ink-muted">{t("resendIn", { seconds: wait })}</p> : null}
      <Button asChild variant="link">
        <Link href="/signup">{t("restart")}</Link>
      </Button>
    </form>
  );
}
