import type { ReactNode } from "react";
import { DataTable, type DataColumn } from "@/components/ui/data-table";
import { cn } from "@/lib/utils";

interface ResponsiveListProps<T> {
  columns: DataColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** The mobile card for one row. */
  card: (row: T) => ReactNode;
  /** Shown instead of an empty table/list. */
  empty: ReactNode;
  caption?: string;
  className?: string;
}

// Table on desktop (md and up), cards on mobile. CSS decides, so there is no layout jump on hydration.
export function ResponsiveList<T>({ columns, rows, rowKey, card, empty, caption, className }: ResponsiveListProps<T>) {
  if (rows.length === 0) return <>{empty}</>;
  return (
    <div data-slot="responsive-list" className={className}>
      <DataTable className="hidden md:block" columns={columns} rows={rows} rowKey={rowKey} caption={caption} />
      <ul className={cn("grid gap-3 md:hidden")} aria-label={caption}>
        {rows.map((row) => (
          <li key={rowKey(row)} className="rounded-lg border border-border bg-background p-4">
            {card(row)}
          </li>
        ))}
      </ul>
    </div>
  );
}
