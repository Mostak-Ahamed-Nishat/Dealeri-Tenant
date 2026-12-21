import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PrintLayoutProps {
  title: string;
  /** Printed under the title, e.g. dealer name and date. */
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}

// A4-friendly document frame (invoice, challan). Wrap screen-only controls in `.no-print`.
export function PrintLayout({ title, meta, children, className }: PrintLayoutProps) {
  return (
    <article
      data-slot="print-layout"
      className={cn(
        "mx-auto w-full max-w-[210mm] rounded-lg border border-border bg-background p-6 text-ink print:max-w-none print:rounded-none print:border-0 print:p-0",
        className,
      )}
    >
      <header className="mb-4 border-b border-border pb-3">
        <h2 className="text-xl font-semibold">{title}</h2>
        {meta ? <div className="text-sm text-ink-muted">{meta}</div> : null}
      </header>
      {children}
    </article>
  );
}
