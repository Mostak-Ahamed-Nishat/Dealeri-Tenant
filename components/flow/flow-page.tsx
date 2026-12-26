import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/page-header";

// Plain single-column page for the signup / onboarding forms. Real styling comes with the design pass.
export function FlowPage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh w-full max-w-md content-start gap-6 px-4 py-8">
      <PageHeader title={title} description={description} />
      {children}
    </main>
  );
}
