-- Fresh-database reference DDL generated from the Prisma schema.
-- Prisma migrations remain the application schema source of truth.
BEGIN;

-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "portfolio_site_content" (
    "id" INTEGER NOT NULL,
    "updated_at" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "portfolio_site_content_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "portfolio_site_content_id_check" CHECK ("id" = 1)
);

-- CreateTable
CREATE TABLE "portfolio_profiles" (
    "site_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "short_bio" TEXT NOT NULL,
    "bio" TEXT NOT NULL,
    "profile_image" TEXT NOT NULL,
    "banner_image" TEXT NOT NULL,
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

    CONSTRAINT "portfolio_skills_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "portfolio_skills_level_check" CHECK ("level" BETWEEN 0 AND 100)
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
    "image" TEXT NOT NULL,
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
    "image" TEXT NOT NULL,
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
    "section_order" JSONB NOT NULL,
    "hidden_sections" JSONB NOT NULL,
    "custom_sections" JSONB NOT NULL,
    "project_locations" JSONB NOT NULL,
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

    CONSTRAINT "portfolio_articles_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "portfolio_articles_status_check" CHECK ("status" IN ('draft', 'published'))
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

-- AddForeignKey
ALTER TABLE "portfolio_profiles" ADD CONSTRAINT "portfolio_profiles_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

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
ALTER TABLE "portfolio_project_technologies" ADD CONSTRAINT "portfolio_project_technologies_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "portfolio_projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_experiences" ADD CONSTRAINT "portfolio_experiences_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_experience_achievements" ADD CONSTRAINT "portfolio_experience_achievements_experience_id_fkey" FOREIGN KEY ("experience_id") REFERENCES "portfolio_experiences"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_testimonials" ADD CONSTRAINT "portfolio_testimonials_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_services" ADD CONSTRAINT "portfolio_services_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_service_features" ADD CONSTRAINT "portfolio_service_features_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "portfolio_services"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portfolio_settings" ADD CONSTRAINT "portfolio_settings_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

COMMENT ON TABLE "portfolio_site_content" IS
    'Singleton portfolio content version and update timestamp.';
COMMENT ON TABLE "portfolio_settings" IS
    'Flexible layout and site-copy settings; structured portfolio content is stored relationally.';

COMMIT;
