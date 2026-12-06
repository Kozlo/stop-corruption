CREATE TABLE "company_reports" (
	"company_id" text NOT NULL,
	"period_end" date NOT NULL,
	"period_start" date NOT NULL,
	"turnover" numeric(16, 2),
	"profit" numeric(16, 2),
	"equity" numeric(16, 2),
	"employees" integer,
	"statement_id" bigint NOT NULL,
	"filed" date,
	CONSTRAINT "company_reports_company_id_period_end_pk" PRIMARY KEY("company_id","period_end")
);
--> statement-breakpoint
ALTER TABLE "awards" ADD COLUMN "parties" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "companies" ADD COLUMN "reports_checked_at" timestamp with time zone;--> statement-breakpoint
-- Added by hand, not generated: the one-time fill of "parties" for the rows already there
-- (a day file is not read again while it is unchanged, so the import alone would never set
-- them). An award's id is <notice>:<lot>:<contract>:<winner>:<party index>; the rows of one
-- winner share all but the last part.
UPDATE "awards" SET "parties" = "counted"."n"
FROM (
  SELECT regexp_replace("id", ':[0-9]+$', '') AS "winner_key", count(*)::int AS "n"
  FROM "awards" GROUP BY 1 HAVING count(*) > 1
) AS "counted"
WHERE regexp_replace("awards"."id", ':[0-9]+$', '') = "counted"."winner_key";