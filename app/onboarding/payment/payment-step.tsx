"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState, type FormEvent } from "react";
import { FlowPage } from "@/components/flow/flow-page";
import { FormError, SelectField, TextField } from "@/components/flow/field";
import { StepGuard } from "@/components/flow/step-guard";
import { useApiErrorText, useFieldErrorText, useStepRedirect } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { MoneyText } from "@/components/ui/money-text";
import { getOnboardingPlans, submitPayment } from "@/lib/api/endpoints";
import { IdempotencyAttempt } from "@/lib/api/idempotency";
import type { OnboardingPlansResponse, SubmitPaymentBody } from "@/lib/api/types";
import { routeForStep } from "@/lib/onboarding-routes";

const CHANNELS = ["bkash", "nagad", "rocket"] as const;

// The price of the plan the owner picked, as integer poisha, to pre-fill the amount (the server still compares it).
function selectedPricePoisha(data: OnboardingPlansResponse | undefined): number | null {
  const selected = data?.selected;
  if (!selected) return null;
  const plan = data.plans.find((p) => p.id === selected.planId);
  return plan?.prices.find((p) => p.period === selected.billingPeriod)?.amountPoisha ?? null;
}

function PaymentForm() {
  const t = useTranslations("onboarding.payment");
  const invalid = useTranslations("errors.rules");
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorText = useApiErrorText();
  const fieldErrorText = useFieldErrorText();
  const stepRedirect = useStepRedirect();
  const attempt = useRef(new IdempotencyAttempt());
  const plans = useQuery({ queryKey: ["onboarding-plans"], queryFn: getOnboardingPlans });

  const [channel, setChannel] = useState("");
  const [trxId, setTrxId] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  const prefill = selectedPricePoisha(plans.data);
  const amount = amountInput ?? (prefill === null ? "" : String(prefill));
  // Digits only: money is an integer number of poisha, never a float.
  const amountValid = /^[0-9]{1,10}$/.test(amount.trim());

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (!amountValid) {
      setFields({ amountPoisha: invalid("invalid") });
      return;
    }
    const body: SubmitPaymentBody = {
      channel: channel as SubmitPaymentBody["channel"],
      trxId,
      senderPhone,
      amountPoisha: Number(amount.trim()),
    };
    setBusy(true);
    setError(null);
    setFields({});
    try {
      const res = await submitPayment(body, attempt.current.keyFor(body));
      attempt.current.clear();
      await queryClient.invalidateQueries({ queryKey: ["me"] });
      router.push(routeForStep(res.onboardingStep));
    } catch (err) {
      if (!stepRedirect(err)) {
        setError(errorText(err));
        setFields(fieldErrorText(err));
      }
      setBusy(false);
    }
  }

  return (
    <FlowPage title={t("title")} description={t("description")}>
      <p className="rounded-sm border border-border px-3 py-2 text-ink-muted">{t("note")}</p>
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <SelectField
          id="channel"
          label={t("channel")}
          value={channel}
          onChange={setChannel}
          options={CHANNELS.map((c) => ({ value: c, label: t(`channels.${c}`) }))}
          placeholder={t("channel")}
          error={fields.channel}
        />
        <TextField id="trxId" label={t("trxId")} value={trxId} onChange={(e) => setTrxId(e.target.value)} autoComplete="off" required error={fields.trxId} />
        <TextField id="senderPhone" label={t("senderPhone")} value={senderPhone} onChange={(e) => setSenderPhone(e.target.value)} type="tel" inputMode="tel" required error={fields.senderPhone} />
        <TextField
          id="amountPoisha"
          label={t("amount")}
          hint={t("amountHint")}
          value={amount}
          onChange={(e) => setAmountInput(e.target.value)}
          inputMode="numeric"
          required
          error={fields.amountPoisha}
        />
        {amountValid ? <MoneyText value={amount.trim()} size="lg" /> : null}
        <FormError message={error} />
        <Button type="submit" size="field" disabled={busy || !channel || !trxId || !senderPhone || !amount}>
          {busy ? t("saving") : t("submit")}
        </Button>
      </form>
    </FlowPage>
  );
}

export function PaymentStep() {
  const t = useTranslations("onboarding.payment");
  return (
    <StepGuard step="payment" title={t("title")}>
      {() => <PaymentForm />}
    </StepGuard>
  );
}
