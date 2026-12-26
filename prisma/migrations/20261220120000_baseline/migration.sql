-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "portfolio_site_content" (
    "id" INTEGER NOT NULL,
    "content" JSONB NOT NULL,
    "updated_at" TEXT NOT NULL,

    CONSTRAINT "portfolio_site_content_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "portfolio_site_content_id_check" CHECK ("id" = 1)
);

-- CreateTable
CREATE TABLE "portfolio_articles" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "created_at" TEXT NOT NULL,
    "updated_at" TEXT NOT NULL,
    "published_at" TEXT,

    CONSTRAINT "portfolio_articles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "portfolio_articles_status_check" CHECK ("status" IN ('draft', 'published'))
);

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_articles_slug_key" ON "portfolio_articles"("slug");
