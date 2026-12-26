import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PaymentStep } from "./payment-step";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("onboarding.payment"))("title") };
}

// E17 POST /api/v1/onboarding/payments (only while the server reports the step `payment`, billing mode manual_trxid)
export default function PaymentPage() {
  return <PaymentStep />;
}
