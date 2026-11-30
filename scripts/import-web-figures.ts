// Loads data/web-figures.json into the database as web-labeled reports.
// Safe to rerun: existing cars are reused, and figures already loaded (or hidden by a moderator) are skipped.
import { readFileSync } from "node:fs";
import path from "node:path";
import { config } from "dotenv";
import { and, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../db/schema";
import { slugify } from "../lib/normalize";
import { flattenWebFigures } from "../lib/web-figures";

config({ path: ".env.local", quiet: true });
config({ quiet: true });

const WEB_IP_HASH = "web";

async function main() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const client = postgres(url, { max: 1, onnotice: () => {} });
  const db = drizzle(client, { schema });
  const figures = flattenWebFigures(
    JSON.parse(readFileSync(path.join(__dirname, "..", "data", "web-figures.json"), "utf8")),
  );
  const carIds = new Map<string, number>();
  let added = 0;
  try {
    for (const f of figures) {
      const key = f.carName.toLowerCase();
      let carId = carIds.get(key);
      if (carId === undefined) {
        // A listed name is vetted, so approve a matching pending car; approved cars can't be renamed or merged away.
        // Approve in the same statement that matches the name so a concurrent rename can't slip in between.
        const nameMatches = sql`lower(${schema.cars.name}) = ${key}`;
        const [approved] = await db
          .update(schema.cars)
          .set({ status: "approved" })
          .where(and(nameMatches, eq(schema.cars.status, "pending")))
          .returning({ id: schema.cars.id });
        const [existing] = approved
          ? [approved]
          : await db.select({ id: schema.cars.id }).from(schema.cars).where(nameMatches).limit(1);
        if (existing) {
          carId = existing.id;
        } else {
          const base = slugify(f.carName);
          let slug = base;
          for (let i = 2; ; i++) {
            const [hit] = await db.select({ id: schema.cars.id }).from(schema.cars).where(eq(schema.cars.slug, slug)).limit(1);
            if (!hit) break;
            slug = `${base}-${i}`;
          }
          const [created] = await db
            .insert(schema.cars)
            .values({ name: f.carName, slug, status: "approved" })
            .returning({ id: schema.cars.id });
          carId = created.id;
        }
        carIds.set(key, carId);
      }
      const inserted = await db
        .insert(schema.reports)
        .values({
          carId,
          source: f.source,
          amount: f.amount,
          platform: f.platform,
          ipHash: WEB_IP_HASH,
          origin: "web",
          sourceUrl: f.url,
        })
        .onConflictDoNothing()
        .returning({ id: schema.reports.id });
      added += inserted.length;
    }
  } finally {
    await client.end();
  }
  console.log(`Web figures: ${added} added, ${figures.length - added} already loaded, ${carIds.size} cars.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
