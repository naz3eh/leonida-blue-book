import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { carNameSchema } from "@/lib/schemas";
import { flattenWebFigures, siteName } from "@/lib/web-figures";

const file = JSON.parse(readFileSync(path.join(__dirname, "..", "..", "data", "web-figures.json"), "utf8"));

describe("data/web-figures.json", () => {
  const rows = flattenWebFigures(file);

  it("parses and has figures", () => {
    expect(rows.length).toBeGreaterThan(0);
  });

  it("only uses car names the submit form would accept", () => {
    for (const r of rows) expect(carNameSchema.safeParse(r.carName).success, r.carName).toBe(true);
  });

  it("spells each car one way", () => {
    const byKey = new Map<string, string>();
    for (const r of rows) {
      const key = r.carName.toLowerCase();
      expect(byKey.get(key) ?? r.carName).toBe(r.carName);
      byKey.set(key, r.carName);
    }
  });
});

describe("flattenWebFigures", () => {
  const page = { url: "https://example.com/a", source: "waink" };

  it("emits one row per amount and drops repeats", () => {
    const rows = flattenWebFigures({ checked: "2026-11-30", pages: [{ ...page, figures: [["Grotti Cheetah", 100, 200, 100]] }] });
    expect(rows.map((r) => r.amount)).toEqual([100, 200]);
    expect(rows[0]).toMatchObject({ carName: "Grotti Cheetah", source: "waink", platform: null, url: page.url });
  });

  it("rejects bad rows", () => {
    const bad = (figures: unknown[], extra = {}) => () =>
      flattenWebFigures({ checked: "2026-11-30", pages: [{ ...page, ...extra, figures }] });
    expect(bad([["Grotti Cheetah"]])).toThrow();
    expect(bad([["Grotti Cheetah", 0]])).toThrow();
    expect(bad([["Grotti Cheetah", 1.5]])).toThrow();
    expect(bad([["Grotti Cheetah", 10]], { url: "http://example.com" })).toThrow();
    expect(bad([["Grotti Cheetah", 10]], { source: "moses" })).toThrow();
  });

  it("shows the site name", () => {
    expect(siteName("https://www.gtafinder.com/gta-6/guides/car-prices")).toBe("gtafinder.com");
  });
});
