"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const PAGE_SIZE = 20;

export type CarRow = {
  slug: string;
  name: string;
  class: string | null;
  reportCount: number;
  webFigureCount: number;
  median: string | null;
};

export function CarSearch({ cars }: { cars: CarRow[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const inputId = useId();
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? cars.filter((c) => c.name.toLowerCase().includes(q)) : cars;
  }, [cars, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={inputId} className="text-sm font-medium">
          Search cars
        </label>
        <Input
          id={inputId}
          type="search"
          placeholder="Type a car name"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          className="h-10"
        />
      </div>
      {filtered.length === 0 ? (
        <p className="rounded-xl border border-border bg-card px-4 py-6 text-muted-foreground" role="status">
          No cars match &ldquo;{query}&rdquo;.{" "}
          <Link href="/submit" className="text-primary underline underline-offset-4">
            Add it with a report
          </Link>
          .
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card" data-testid="car-list">
          {visible.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/cars/${c.slug}`}
                className="flex items-center justify-between gap-4 px-4 py-3 hover:bg-accent/60"
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{c.name}</span>
                  {c.class ? <span className="text-sm text-muted-foreground">{c.class}</span> : null}
                </span>
                <span className="shrink-0 text-right">
                  <span className="block font-semibold tabular-nums">
                    {c.median ?? <span className="text-sm font-normal text-muted-foreground">Not enough reports yet</span>}
                  </span>
                  {c.median && c.webFigureCount > 0 ? (
                    <span className="block text-xs text-muted-foreground">includes web figures</span>
                  ) : null}
                  <span className="text-sm text-muted-foreground">
                    {c.reportCount} {c.reportCount === 1 ? "report" : "reports"}
                    {c.webFigureCount > 0
                      ? ` · ${c.webFigureCount} from the web`
                      : ""}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {pageCount > 1 ? (
        <nav aria-label="Car list pages" className="flex items-center justify-between gap-4" data-testid="car-pagination">
          <Button variant="outline" size="sm" disabled={current === 1} onClick={() => setPage(current - 1)}>
            Previous
          </Button>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            Page {current} of {pageCount}
          </p>
          <Button variant="outline" size="sm" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
            Next
          </Button>
        </nav>
      ) : null}
    </div>
  );
}
