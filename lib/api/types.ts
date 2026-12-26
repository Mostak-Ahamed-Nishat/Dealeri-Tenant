import type { components } from "./schema";

// Aliases over the generated OpenAPI types (never hand-write API shapes).
type S = components["schemas"];
export type SignupStartBody = S["SignupStartDto"];
export type SignupOtpResponse = S["SignupOtpResponseDto"];
export type Me = S["MeResponseDto"];
export type BusinessBody = S["BusinessDto"];
export type BusinessResponse = S["BusinessResponseDto"];
export type Plan = S["PlanDto"];
export type PlansResponse = S["PlansResponseDto"];
export type OnboardingPlansResponse = S["OnboardingPlansResponseDto"];
export type SelectSubscriptionBody = S["SelectSubscriptionDto"];
export type SelectSubscriptionResponse = S["SelectSubscriptionResponseDto"];
export type SubmitPaymentBody = S["SubmitPaymentDto"];
export type SubmitPaymentResponse = S["SubmitPaymentResponseDto"];
export type OnboardingStatus = S["OnboardingStatusResponseDto"];
export type OnboardingStep = NonNullable<Me["tenant"]>["onboardingStep"];
export type BillingPeriod = Plan["prices"][number]["period"];
