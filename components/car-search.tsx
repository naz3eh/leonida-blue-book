"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Input } from "@/components/ui/input";

export const PAGE_SIZE = 20;
const SHOWN_KEY = "car-list-shown";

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
  const [shown, setShown] = useState(PAGE_SIZE);
  const sentinel = useRef<HTMLDivElement>(null);
  const inputId = useId();

  // Remember how far the visitor scrolled so Back from a car page lands on the same rows.
  // Storage can be blocked by the browser; the list still works without it.
  useEffect(() => {
    try {
      const saved = Number(sessionStorage.getItem(SHOWN_KEY));
      if (saved > PAGE_SIZE) setShown(saved);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem(SHOWN_KEY, String(shown));
    } catch {}
  }, [shown]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? cars.filter((c) => c.name.toLowerCase().includes(q)) : cars;
  }, [cars, query]);
  const visible = filtered.slice(0, shown);
  const hasMore = filtered.length > shown;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) setShown((n) => n + PAGE_SIZE);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, shown]);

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
            setShown(PAGE_SIZE);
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
      {hasMore ? (
        <div ref={sentinel} className="py-2 text-center text-sm text-muted-foreground" data-testid="car-list-more">
          Loading more cars…
        </div>
      ) : null}
    </div>
  );
}
