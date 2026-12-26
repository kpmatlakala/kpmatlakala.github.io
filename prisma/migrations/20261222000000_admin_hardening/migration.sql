-- Existing content starts at version 1. Changes use optimistic concurrency.
ALTER TABLE "portfolio_site_content"
    ADD COLUMN "version" INTEGER NOT NULL DEFAULT 1;

CREATE TABLE "admin_login_rate_limits" (
    "key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL,
    "reset_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "admin_login_rate_limits_pkey" PRIMARY KEY ("key")
);

CREATE INDEX "admin_login_rate_limits_reset_at_idx"
    ON "admin_login_rate_limits"("reset_at");
