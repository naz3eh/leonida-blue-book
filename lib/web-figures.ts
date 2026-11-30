import { z } from "zod";
import { MAX_AMOUNT } from "./schemas";

const amount = z.number().int().min(1).max(MAX_AMOUNT);
const carName = z
  .string()
  .min(2)
  .max(60)
  .regex(/^[\p{L}\p{N} .'&\-/()]+$/u);

export const webFiguresFileSchema = z.object({
  checked: z.iso.date(),
  pages: z.array(
    z.object({
      url: z.url({ protocol: /^https$/ }),
      source: z.enum(["waink", "fence", "randy"]),
      platform: z.enum(["ps5", "xbox"]).optional(),
      figures: z.array(z.tuple([carName], amount).check(z.minLength(2))).min(1),
    }),
  ),
});

export type WebFigure = {
  carName: string;
  source: "waink" | "fence" | "randy";
  amount: number;
  platform: "ps5" | "xbox" | null;
  url: string;
};

/** Flattens the curated file into one row per published figure. */
export function flattenWebFigures(input: unknown): WebFigure[] {
  const file = webFiguresFileSchema.parse(input);
  const rows: WebFigure[] = [];
  const seen = new Set<string>();
  for (const page of file.pages) {
    for (const [carName, ...amounts] of page.figures) {
      for (const value of amounts) {
        const key = `${carName.toLowerCase()}|${page.source}|${value}|${page.url}`;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push({ carName, source: page.source, amount: value, platform: page.platform ?? null, url: page.url });
      }
    }
  }
  return rows;
}

export function siteName(url: string): string {
  return new URL(url).hostname.replace(/^www\./, "");
}
