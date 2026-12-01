CREATE TABLE "awards" (
	"id" text PRIMARY KEY NOT NULL,
	"notice_id" uuid NOT NULL,
	"procedure_id" uuid,
	"notice_type" text NOT NULL,
	"day" date NOT NULL,
	"decided" date,
	"authority_name" text,
	"authority_search" text,
	"authority_id" text,
	"buyer_kind" text NOT NULL,
	"winner_name" text,
	"winner_search" text,
	"winner_company_id" text,
	"winner_kind" text NOT NULL,
	"price" numeric(14, 2),
	"framework" boolean NOT NULL,
	"offers" integer,
	"eu_funded" boolean,
	"cancelled" boolean NOT NULL,
	"current" boolean NOT NULL,
	"eis_url" text,
	"lowest_offer" numeric(14, 2),
	"highest_offer" numeric(14, 2),
	CONSTRAINT "awards_person_has_no_name" CHECK ("awards"."winner_kind" <> 'person' or ("awards"."winner_name" is null and "awards"."winner_search" is null and "awards"."winner_company_id" is null)),
	CONSTRAINT "awards_authority_has_no_person" CHECK (("awards"."authority_name" is null) = ("awards"."authority_search" is null) and ("awards"."authority_name" is not null or "awards"."authority_id" is null))
);
--> statement-breakpoint
CREATE TABLE "companies" (
	"company_id" text PRIMARY KEY NOT NULL,
	"registered" date,
	"closed" text,
	"terminated" date,
	"source" text NOT NULL,
	"looked_up_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "import_days" (
	"day" date PRIMARY KEY NOT NULL,
	"status" text NOT NULL,
	"notices" integer DEFAULT 0 NOT NULL,
	"rows" integer DEFAULT 0 NOT NULL,
	"etag" text,
	"imported_at" timestamp with time zone DEFAULT now() NOT NULL,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "replacements" (
	"old_notice_id" uuid NOT NULL,
	"new_notice_id" uuid NOT NULL,
	CONSTRAINT "replacements_old_notice_id_new_notice_id_pk" PRIMARY KEY("old_notice_id","new_notice_id")
);
--> statement-breakpoint
CREATE INDEX "awards_winner_search_trgm_idx" ON "awards" USING gin ("winner_search" gin_trgm_ops) WHERE current and not cancelled;--> statement-breakpoint
CREATE INDEX "awards_authority_search_trgm_idx" ON "awards" USING gin ("authority_search" gin_trgm_ops) WHERE current and not cancelled;--> statement-breakpoint
CREATE INDEX "awards_decided_idx" ON "awards" USING btree ("decided" DESC NULLS LAST,"id" DESC NULLS LAST) WHERE current and not cancelled;--> statement-breakpoint
CREATE INDEX "awards_price_idx" ON "awards" USING btree ("price" DESC NULLS LAST,"id" DESC NULLS LAST) WHERE current and not cancelled;--> statement-breakpoint
CREATE INDEX "awards_offers_idx" ON "awards" USING btree ("offers" DESC NULLS LAST,"id" DESC NULLS LAST) WHERE current and not cancelled;--> statement-breakpoint
CREATE INDEX "awards_notice_id_idx" ON "awards" USING btree ("notice_id");