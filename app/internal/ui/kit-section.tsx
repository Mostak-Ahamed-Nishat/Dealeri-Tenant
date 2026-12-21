import type { ReactNode } from "react";

export function KitSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid gap-4">
      <h2 id={`${id}-title`} className="border-b border-border pb-2 text-xl font-semibold text-ink">
        {title}
      </h2>
      {children}
    </section>
  );
}
