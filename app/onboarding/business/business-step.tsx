"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { FlowPage } from "@/components/flow/flow-page";
import { FormError, SelectField, TextField } from "@/components/flow/field";
import { StepGuard } from "@/components/flow/step-guard";
import { useApiErrorText, useFieldErrorText, useStepRedirect } from "@/components/flow/use-api-error";
import { Button } from "@/components/ui/button";
import { saveBusiness } from "@/lib/api/endpoints";
import type { BusinessBody } from "@/lib/api/types";
import { BD_DIVISIONS, districtsOf } from "@/lib/bd-areas";
import { routeForStep } from "@/lib/onboarding-routes";

const BUSINESS_TYPES = ["fmcg_dealer", "distributor", "wholesaler", "other"] as const;

function BusinessForm() {
  const t = useTranslations("onboarding.business");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorText = useApiErrorText();
  const fieldErrorText = useFieldErrorText();
  const stepRedirect = useStepRedirect();

  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [line, setLine] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    setFields({});
    const body: BusinessBody = {
      businessName,
      businessType: businessType as BusinessBody["businessType"],
      address: { division, district, line },
      locale: locale === "en" ? "en" : "bn",
    };
    try {
      const res = await saveBusiness(body);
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
      <form onSubmit={onSubmit} className="grid gap-4" noValidate>
        <TextField id="businessName" label={t("name")} value={businessName} onChange={(e) => setBusinessName(e.target.value)} required error={fields.businessName} />
        <SelectField
          id="businessType"
          label={t("type")}
          value={businessType}
          onChange={setBusinessType}
          options={BUSINESS_TYPES.map((v) => ({ value: v, label: t(`types.${v}`) }))}
          placeholder={t("type")}
          error={fields.businessType}
        />
        <SelectField
          id="division"
          label={t("division")}
          value={division}
          onChange={(value) => {
            setDivision(value);
            setDistrict("");
          }}
          options={BD_DIVISIONS.map((d) => ({ value: d.key, label: d.name }))}
          placeholder={t("division")}
          error={fields["address.division"]}
        />
        <SelectField
          id="district"
          label={t("district")}
          value={district}
          onChange={setDistrict}
          options={districtsOf(division).map((d) => ({ value: d.key, label: d.name }))}
          placeholder={t("district")}
          disabled={!division}
          error={fields["address.district"]}
        />
        <TextField id="addressLine" label={t("address")} value={line} onChange={(e) => setLine(e.target.value)} autoComplete="street-address" required error={fields["address.line"]} />
        <FormError message={error} />
        <Button type="submit" size="field" disabled={busy || !businessName || !businessType || !division || !district || !line}>
          {busy ? t("saving") : t("submit")}
        </Button>
      </form>
    </FlowPage>
  );
}

export function BusinessStep() {
  const t = useTranslations("onboarding.business");
  return (
    <StepGuard step="business_setup" title={t("title")}>
      {() => <BusinessForm />}
    </StepGuard>
  );
}
