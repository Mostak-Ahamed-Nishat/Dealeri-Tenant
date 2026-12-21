import { CircleAlert, CircleCheck, CircleDashed, CircleX, Info, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

// Status = colour + icon + word, never colour alone (docs/04 §6). Border-first, no filled blocks.
const tones: Record<StatusTone, { icon: LucideIcon; text: string; iconColor: string }> = {
  success: { icon: CircleCheck, text: "text-success-text", iconColor: "text-success-text" },
  warning: { icon: CircleAlert, text: "text-warning-text", iconColor: "text-warning-icon" },
  danger: { icon: CircleX, text: "text-danger-text", iconColor: "text-danger-text" },
  info: { icon: Info, text: "text-info-text", iconColor: "text-info-text" },
  neutral: { icon: CircleDashed, text: "text-ink-muted", iconColor: "text-ink-muted" },
};

interface StatusPillProps {
  tone: StatusTone;
  /** The status word, already translated. Required: a pill without a word is colour-only. */
  label: string;
  className?: string;
}

export function StatusPill({ tone, label, className }: StatusPillProps) {
  const { icon: Icon, text, iconColor } = tones[tone];
  return (
    <span
      data-slot="status-pill"
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-0.5 text-sm font-medium whitespace-nowrap",
        text,
        className,
      )}
    >
      <Icon aria-hidden className={cn("size-4", iconColor)} />
      {label}
    </span>
  );
}
