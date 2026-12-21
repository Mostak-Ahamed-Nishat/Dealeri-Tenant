import { cn } from "@/lib/utils";
import { formatMoney, toPoisha, type PoishaInput } from "@/lib/format";

type Tone = "default" | "positive" | "negative";

interface MoneyTextProps {
  /** Integer poisha, exactly as the API sends it. */
  value: PoishaInput;
  /** Colour by sign. Positive money is text colour only — never a filled block (docs/04 §2). */
  tone?: Tone | "auto";
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizes = { sm: "text-sm", md: "text-base", lg: "text-xl font-semibold", xl: "text-3xl font-semibold" };
const tones: Record<Tone, string> = {
  default: "text-ink",
  positive: "text-success-text",
  negative: "text-danger-text",
};

export function MoneyText({ value, tone = "default", size = "md", className }: MoneyTextProps) {
  const poisha = toPoisha(value);
  const resolved: Tone = tone === "auto" ? (poisha < 0n ? "negative" : poisha > 0n ? "positive" : "default") : tone;
  return (
    <span data-slot="money-text" className={cn("tabular whitespace-nowrap", sizes[size], tones[resolved], className)}>
      {formatMoney(poisha)}
    </span>
  );
}
