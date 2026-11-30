import type { WebFigureRow } from "@/lib/queries";
import { PLATFORM_LABELS, SOURCE_LABELS } from "@/lib/sources";
import { formatAmount } from "@/lib/stats";
import { siteName } from "@/lib/web-figures";

export function WebFigureList({ figures }: { figures: WebFigureRow[] }) {
  return (
    <ul className="divide-y divide-border rounded-xl border border-border bg-card" data-testid="web-figure-list">
      {figures.map((f) => (
        <li key={f.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
          <p className="font-medium tabular-nums">
            {formatAmount(f.amount)}
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {SOURCE_LABELS[f.source]}
              {f.platform ? ` · ${PLATFORM_LABELS[f.platform]}` : ""}
            </span>
          </p>
          <a
            href={f.sourceUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-sm text-primary underline underline-offset-4"
          >
            Web · {siteName(f.sourceUrl)}
          </a>
        </li>
      ))}
    </ul>
  );
}
