BEGIN;
LOCK TABLE portfolio_site_content, portfolio_settings IN ACCESS EXCLUSIVE MODE;

-- AlterTable
ALTER TABLE "portfolio_profiles" ALTER COLUMN "profile_image" DROP NOT NULL,
ALTER COLUMN "banner_image" DROP NOT NULL;

-- AlterTable
ALTER TABLE "portfolio_projects" ALTER COLUMN "image" DROP NOT NULL;

-- AlterTable
ALTER TABLE "portfolio_testimonials" ALTER COLUMN "image" DROP NOT NULL;

-- AlterTable
ALTER TABLE "portfolio_settings" ADD COLUMN     "footer_template" TEXT,
ADD COLUMN     "projects_on_home" BOOLEAN,
ADD COLUMN     "projects_on_writing" BOOLEAN,
ADD COLUMN     "theme_key" TEXT,
ADD COLUMN     "use_default_navigation" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "portfolio_articles" ADD COLUMN     "cover_id" INTEGER;

-- CreateTable
CREATE TABLE "portfolio_sections" (
    "site_id" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "position" INTEGER,
    "hidden_position" INTEGER,
    "custom_position" INTEGER,
    "title" TEXT,
    "body" TEXT,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_sections_pkey" PRIMARY KEY ("site_id","key")
);

-- CreateTable
CREATE TABLE "portfolio_navigation_items" (
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "visible" BOOLEAN NOT NULL,

    CONSTRAINT "portfolio_navigation_items_pkey" PRIMARY KEY ("site_id","position")
);

-- CreateTable
CREATE TABLE "portfolio_drafts" (
    "site_id" INTEGER NOT NULL,
    "based_on_version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolio_drafts_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "portfolio_media_assets" (
    "id" SERIAL NOT NULL,
    "source" TEXT NOT NULL,
    "alt_text" TEXT,
    "media_type" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolio_media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_credentials" (
    "id" SERIAL NOT NULL,
    "site_id" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "issued_on" DATE,
    "expires_on" DATE,
    "verification_url" TEXT,
    "asset_id" INTEGER,
    "position" INTEGER NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "portfolio_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_documents" (
    "id" SERIAL NOT NULL,
    "site_id" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "asset_id" INTEGER NOT NULL,
    "visible" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "portfolio_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_pages" (
    "site_id" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "share_image_id" INTEGER,

    CONSTRAINT "portfolio_pages_pkey" PRIMARY KEY ("site_id","key")
);

-- CreateTable
CREATE TABLE "portfolio_tags" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "portfolio_tags_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_article_tags" (
    "article_id" TEXT NOT NULL,
    "tag_id" INTEGER NOT NULL,

    CONSTRAINT "portfolio_article_tags_pkey" PRIMARY KEY ("article_id","tag_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_sections_site_id_position_key" ON "portfolio_sections"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_sections_site_id_hidden_position_key" ON "portfolio_sections"("site_id", "hidden_position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_sections_site_id_custom_position_key" ON "portfolio_sections"("site_id", "custom_position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_media_assets_source_key" ON "portfolio_media_assets"("source");

-- CreateIndex
CREATE INDEX "portfolio_credentials_asset_id_idx" ON "portfolio_credentials"("asset_id");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_credentials_site_id_position_key" ON "portfolio_credentials"("site_id", "position");

-- CreateIndex
CREATE INDEX "portfolio_documents_asset_id_idx" ON "portfolio_documents"("asset_id");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_documents_site_id_key_key" ON "portfolio_documents"("site_id", "key");

-- CreateIndex
CREATE INDEX "portfolio_pages_share_image_id_idx" ON "portfolio_pages"("share_image_id");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_tags_slug_key" ON "portfolio_tags"("slug");

-- CreateIndex
CREATE INDEX "portfolio_article_tags_tag_id_idx" ON "portfolio_article_tags"("tag_id");

-- CreateIndex
CREATE INDEX "portfolio_articles_status_published_at_idx" ON "portfolio_articles"("status", "published_at");

-- CreateIndex
CREATE INDEX "portfolio_articles_cover_id_idx" ON "portfolio_articles"("cover_id");

-- All three lists can differ. A custom section removed from the page stays editable.
WITH ordered AS (
  SELECT site_id, item.key, (ord - 1)::int AS position
  FROM portfolio_settings
  CROSS JOIN LATERAL jsonb_array_elements_text(section_order) WITH ORDINALITY AS item(key, ord)
), hidden AS (
  SELECT site_id, item.key, (ord - 1)::int AS hidden_position
  FROM portfolio_settings
  CROSS JOIN LATERAL jsonb_array_elements_text(hidden_sections) WITH ORDINALITY AS item(key, ord)
), custom AS (
  SELECT site_id, entry->>'id' AS key, (ord - 1)::int AS custom_position,
         entry->>'title' AS title, entry->>'body' AS body, (entry->>'visible')::boolean AS visible
  FROM portfolio_settings
  CROSS JOIN LATERAL jsonb_array_elements(custom_sections) WITH ORDINALITY AS item(entry, ord)
)
INSERT INTO portfolio_sections (site_id, key, position, hidden_position, custom_position, title, body, visible)
SELECT site_id, key, position, hidden_position, custom_position, title, body, visible
FROM ordered FULL JOIN hidden USING (site_id, key) FULL JOIN custom USING (site_id, key);

INSERT INTO portfolio_navigation_items (site_id, position, label, href, visible)
SELECT site_id, (ord - 1)::int, entry->>'label', entry->>'href', (entry->>'visible')::boolean
FROM portfolio_settings
CROSS JOIN LATERAL jsonb_array_elements(site_copy #> '{header,navItems}')
  WITH ORDINALITY AS item(entry, ord);

UPDATE portfolio_settings SET
  projects_on_home = (project_locations->>'main')::boolean,
  projects_on_writing = (project_locations->>'blogs')::boolean,
  use_default_navigation = (site_copy #> '{header,navItems}') IS NULL,
  site_copy = site_copy #- '{header,navItems}';

-- Empty image fields in the editor mean no asset.
UPDATE portfolio_profiles SET profile_image = NULLIF(profile_image, ''), banner_image = NULLIF(banner_image, '');
UPDATE portfolio_projects SET image = NULL WHERE image = '';
UPDATE portfolio_testimonials SET image = NULL WHERE image = '';
INSERT INTO portfolio_media_assets (source)
SELECT source FROM (
  SELECT profile_image FROM portfolio_profiles
  UNION SELECT banner_image FROM portfolio_profiles
  UNION SELECT image FROM portfolio_projects
  UNION SELECT image FROM portfolio_testimonials
  UNION SELECT NULLIF(site_copy #>> '{header,resumeHref}', '') FROM portfolio_settings
) AS media(source) WHERE source IS NOT NULL;

ALTER TABLE portfolio_settings
  DROP COLUMN custom_sections,
  DROP COLUMN hidden_sections,
  DROP COLUMN project_locations,
  DROP COLUMN section_order;

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_profile_image_fkey" FOREIGN KEY ("profile_image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_banner_image_fkey" FOREIGN KEY ("banner_image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_image_fkey" FOREIGN KEY ("image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_testimonials" ADD CONSTRAINT "portfolio_testimonials_image_fkey" FOREIGN KEY ("image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_articles" ADD CONSTRAINT "portfolio_articles_cover_id_fkey" FOREIGN KEY ("cover_id") REFERENCES "portfolio_media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_sections" ADD CONSTRAINT "portfolio_sections_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_settings"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_navigation_items" ADD CONSTRAINT "portfolio_navigation_items_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_settings"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_drafts" ADD CONSTRAINT "portfolio_drafts_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_credentials" ADD CONSTRAINT "portfolio_credentials_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_credentials" ADD CONSTRAINT "portfolio_credentials_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "portfolio_media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_documents" ADD CONSTRAINT "portfolio_documents_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_documents" ADD CONSTRAINT "portfolio_documents_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "portfolio_media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_pages" ADD CONSTRAINT "portfolio_pages_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_pages" ADD CONSTRAINT "portfolio_pages_share_image_id_fkey" FOREIGN KEY ("share_image_id") REFERENCES "portfolio_media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_article_tags" ADD CONSTRAINT "portfolio_article_tags_article_id_fkey" FOREIGN KEY ("article_id") REFERENCES "portfolio_articles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_article_tags" ADD CONSTRAINT "portfolio_article_tags_tag_id_fkey" FOREIGN KEY ("tag_id") REFERENCES "portfolio_tags"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE portfolio_sections
  ADD CONSTRAINT portfolio_section_order_check CHECK (
    (position IS NOT NULL OR hidden_position IS NOT NULL OR custom_position IS NOT NULL)
    AND position >= 0 AND hidden_position >= 0 AND custom_position >= 0
  ),
  ADD CONSTRAINT portfolio_custom_section_check CHECK (
    (custom_position IS NULL AND title IS NULL AND body IS NULL AND visible IS NULL)
    OR (custom_position IS NOT NULL AND title IS NOT NULL AND body IS NOT NULL)
  );
ALTER TABLE portfolio_navigation_items
  ADD CONSTRAINT portfolio_navigation_position_check CHECK (position >= 0);
ALTER TABLE portfolio_credentials
  ADD CONSTRAINT portfolio_credential_dates_check CHECK (expires_on >= issued_on),
  ADD CONSTRAINT portfolio_credential_position_check CHECK (position >= 0);
ALTER TABLE portfolio_drafts
  ADD CONSTRAINT portfolio_draft_version_check CHECK (based_on_version > 0),
  ADD CONSTRAINT portfolio_draft_shape_check CHECK (jsonb_typeof(snapshot) = 'object');
ALTER TABLE portfolio_media_assets
  ADD CONSTRAINT portfolio_media_source_check CHECK (source <> '');

COMMIT;
