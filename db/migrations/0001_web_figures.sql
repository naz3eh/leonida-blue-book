CREATE TYPE "public"."report_origin" AS ENUM('player', 'web');--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "origin" "report_origin" DEFAULT 'player' NOT NULL;--> statement-breakpoint
ALTER TABLE "reports" ADD COLUMN "source_url" text;--> statement-breakpoint
CREATE UNIQUE INDEX "reports_web_figure_idx" ON "reports" USING btree ("car_id","source","amount","source_url") WHERE "reports"."origin" = 'web';