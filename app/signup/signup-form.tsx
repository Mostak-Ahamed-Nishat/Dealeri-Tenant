"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { FormError, SelectField, TextField } from "@/components/flow/field";
import { useApiErrorText, useFieldErrorText } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { signupStart } from "@/lib/api/endpoints";
import { IdempotencyAttempt } from "@/lib/api/idempotency";
import { TERMS_VERSION } from "@/lib/api/turnstile";
import type { SignupStartBody } from "@/lib/api/types";
import { saveSignupTimers } from "@/lib/signup-timers";

export function SignupForm() {
  const t = useTranslations("onboarding.signup");
  const uiLocale = useLocale();
  const router = useRouter();
  const errorText = useApiErrorText();
  const fieldErrorText = useFieldErrorText();
  const attempt = useRef(new IdempotencyAttempt());

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [locale, setLocale] = useState(uiLocale === "en" ? "en" : "bn");
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || !terms || !privacy) return;
    setBusy(true);
    setError(null);
    setFields({});
    // The server is the authority; this only builds the body. tenant/role/price are never sent.
    const body: SignupStartBody = {
      name,
      phone,
      password,
      locale: locale === "en" ? "en" : "bn",
      termsAccepted: true,
      termsVersion: TERMS_VERSION,
      source: "direct",
    };
    try {
      const res = await signupStart(body, attempt.current.keyFor(body));
      attempt.current.clear();
      saveSignupTimers(res);
      router.push("/signup/verify");
    } catch (err) {
      setError(errorText(err));
      setFields(fieldErrorText(err));
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      <TextField id="name" label={t("name")} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required error={fields.name} />
      <TextField
        id="phone"
        label={t("phone")}
        hint={t("phoneHint")}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
        error={fields.phone}
      />
      <TextField
        id="password"
        label={t("password")}
        hint={t("passwordHint")}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        type="password"
        autoComplete="new-password"
        required
        error={fields.password}
      />
      <SelectField
        id="locale"
        label={t("locale")}
        value={locale}
        onChange={setLocale}
        options={[
          { value: "bn", label: "বাংলা" },
          { value: "en", label: "English" },
        ]}
        placeholder={t("locale")}
      />
      <div className="flex items-center gap-3">
        <input id="terms" type="checkbox" className="size-5" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
        <Label htmlFor="terms">{t("terms")}</Label>
      </div>
      <div className="flex items-center gap-3">
        <input id="privacy" type="checkbox" className="size-5" checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} />
        <Label htmlFor="privacy">{t("privacy")}</Label>
      </div>
      <FormError message={error} />
      <Button type="submit" size="field" disabled={busy || !terms || !privacy}>
        {busy ? t("submitting") : t("submit")}
      </Button>
      <p className="text-sm text-ink-muted">
        {t("loginNote")} <Link href="/login" className="underline">/login</Link>
      </p>
    </form>
  );
}
