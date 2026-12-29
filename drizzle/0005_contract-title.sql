ALTER TABLE "awards" ADD COLUMN "title" text;--> statement-breakpoint
ALTER TABLE "awards" ADD COLUMN "title_search" text;--> statement-breakpoint
CREATE INDEX "awards_title_search_trgm_idx" ON "awards" USING gin ("title_search" gin_trgm_ops) WHERE current and not cancelled;--> statement-breakpoint
ALTER TABLE "awards" ADD CONSTRAINT "awards_title_has_no_person" CHECK (("awards"."title" is null) = ("awards"."title_search" is null) and ("awards"."title" is null or ("awards"."winner_kind" <> 'person' and "awards"."authority_name" is not null)));