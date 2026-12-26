-- Fresh PostgreSQL database only. For Prisma-managed databases use migrate deploy.
BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "portfolio_site_content" (
    "id" INTEGER NOT NULL,
    "updated_at" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "portfolio_site_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_profiles" (
    "site_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "short_bio" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "profile_image" TEXT,
    "banner_image" TEXT,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "location" TEXT NOT NULL,

    CONSTRAINT "portfolio_profiles_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "portfolio_profile_stats" (
    "id" SERIAL NOT NULL,
    "profile_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_profile_stats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_social_links" (
    "id" SERIAL NOT NULL,
    "profile_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "platform" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_social_links_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_skill_categories" (
    "id" SERIAL NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_skill_categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_skills" (
    "id" SERIAL NOT NULL,
    "category_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "level" INTEGER NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_skill_tools" (
    "id" SERIAL NOT NULL,
    "skill_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "portfolio_skill_tools_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_education" (
    "id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "degree" TEXT,
    "course" TEXT,
    "institution" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_projects" (
    "id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "year" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "live_url" TEXT,
    "github_url" TEXT,
    "featured" BOOLEAN NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_project_technologies" (
    "id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "portfolio_project_technologies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_experiences" (
    "id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "company" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "position_name" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_experience_achievements" (
    "id" SERIAL NOT NULL,
    "experience_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "portfolio_experience_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_testimonials" (
    "id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "image" TEXT,
    "quote" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_testimonials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_services" (
    "id" INTEGER NOT NULL,
    "site_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "visible" BOOLEAN,

    CONSTRAINT "portfolio_services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_service_features" (
    "id" SERIAL NOT NULL,
    "service_id" INTEGER NOT NULL,
    "position" INTEGER NOT NULL,
    "label" TEXT NOT NULL,

    CONSTRAINT "portfolio_service_features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_settings" (
    "site_id" INTEGER NOT NULL,
    "header_template" TEXT NOT NULL DEFAULT 'floating',
    "footer_template" TEXT,
    "theme_key" TEXT,
    "projects_on_home" BOOLEAN,
    "projects_on_writing" BOOLEAN,
    "use_default_navigation" BOOLEAN NOT NULL DEFAULT true,
    "site_copy" JSONB NOT NULL,

    CONSTRAINT "portfolio_settings_pkey" PRIMARY KEY ("site_id")
);

-- CreateTable
CREATE TABLE "admin_login_rate_limits" (
    "key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL,
    "reset_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "admin_login_rate_limits_pkey" PRIMARY KEY ("key")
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
    "cover_id" INTEGER,

    CONSTRAINT "portfolio_articles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portfolio_revisions" (
    "site_id" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "saved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolio_revisions_pkey" PRIMARY KEY ("site_id","version")
);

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
CREATE UNIQUE INDEX "portfolio_profile_stats_profile_id_position_key" ON "portfolio_profile_stats"("profile_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_social_links_profile_id_position_key" ON "portfolio_social_links"("profile_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_skill_categories_site_id_position_key" ON "portfolio_skill_categories"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_skills_category_id_position_key" ON "portfolio_skills"("category_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_skill_tools_skill_id_position_key" ON "portfolio_skill_tools"("skill_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_education_site_id_position_key" ON "portfolio_education"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_projects_site_id_position_key" ON "portfolio_projects"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_project_technologies_project_id_position_key" ON "portfolio_project_technologies"("project_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_experiences_site_id_position_key" ON "portfolio_experiences"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_experience_achievements_experience_id_position_key" ON "portfolio_experience_achievements"("experience_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_testimonials_site_id_position_key" ON "portfolio_testimonials"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_services_site_id_position_key" ON "portfolio_services"("site_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_service_features_service_id_position_key" ON "portfolio_service_features"("service_id", "position");

-- CreateIndex
CREATE INDEX "admin_login_rate_limits_reset_at_idx" ON "admin_login_rate_limits"("reset_at");

-- CreateIndex
CREATE UNIQUE INDEX "portfolio_articles_slug_key" ON "portfolio_articles"("slug");

-- CreateIndex
CREATE INDEX "portfolio_articles_status_published_at_idx" ON "portfolio_articles"("status", "published_at");

-- CreateIndex
CREATE INDEX "portfolio_articles_cover_id_idx" ON "portfolio_articles"("cover_id");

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

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_profile_image_fkey" FOREIGN KEY ("profile_image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_banner_image_fkey" FOREIGN KEY ("banner_image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_profile_stats" ADD CONSTRAINT "portfolio_profile_stats_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "portfolio_profiles"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_social_links" ADD CONSTRAINT "portfolio_social_links_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "portfolio_profiles"("site_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_skill_categories" ADD CONSTRAINT "portfolio_skill_categories_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_skills" ADD CONSTRAINT "portfolio_skills_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "portfolio_skill_categories"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_skill_tools" ADD CONSTRAINT "portfolio_skill_tools_skill_id_fkey" FOREIGN KEY ("skill_id") REFERENCES "portfolio_skills"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_education" ADD CONSTRAINT "portfolio_education_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_image_fkey" FOREIGN KEY ("image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_project_technologies" ADD CONSTRAINT "portfolio_project_technologies_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "portfolio_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_experiences" ADD CONSTRAINT "portfolio_experiences_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_experience_achievements" ADD CONSTRAINT "portfolio_experience_achievements_experience_id_fkey" FOREIGN KEY ("experience_id") REFERENCES "portfolio_experiences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_testimonials" ADD CONSTRAINT "portfolio_testimonials_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_testimonials" ADD CONSTRAINT "portfolio_testimonials_image_fkey" FOREIGN KEY ("image") REFERENCES "portfolio_media_assets"("source") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "portfolio_services" ADD CONSTRAINT "portfolio_services_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_service_features" ADD CONSTRAINT "portfolio_service_features_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "portfolio_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_settings" ADD CONSTRAINT "portfolio_settings_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_articles" ADD CONSTRAINT "portfolio_articles_cover_id_fkey" FOREIGN KEY ("cover_id") REFERENCES "portfolio_media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_revisions" ADD CONSTRAINT "portfolio_revisions_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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

ALTER TABLE portfolio_site_content ADD CONSTRAINT portfolio_site_content_id_check CHECK (id = 1);
ALTER TABLE portfolio_articles ADD CONSTRAINT portfolio_articles_status_check CHECK (status IN ('draft', 'published'));
ALTER TABLE portfolio_skills ADD CONSTRAINT portfolio_skills_level_check CHECK (level BETWEEN 0 AND 100);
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
