BEGIN;
LOCK TABLE "portfolio_site_content" IN ACCESS EXCLUSIVE MODE;

-- Preserve the exact legacy document, including fields outside today's editor.
CREATE TABLE "portfolio_revisions" (
    "site_id" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "snapshot" JSONB NOT NULL,
    "saved_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portfolio_revisions_pkey" PRIMARY KEY ("site_id","version")
);
ALTER TABLE "portfolio_revisions" ADD CONSTRAINT "portfolio_revisions_site_id_fkey" FOREIGN KEY ("site_id") REFERENCES "portfolio_site_content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "portfolio_revisions" ("site_id", "version", "snapshot")
SELECT "id", "version", "content" FROM "portfolio_site_content";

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

-- Preserve the existing JSON document as normalized rows before removing the column.
INSERT INTO "portfolio_profiles" (
    "site_id", "name", "title", "short_bio", "bio", "profile_image",
    "banner_image", "email", "phone", "location"
)
SELECT
    "id",
    "content" #>> '{profile,name}',
    "content" #>> '{profile,title}',
    "content" #>> '{profile,shortBio}',
    "content" #>> '{profile,bio}',
    "content" #>> '{profile,profileImage}',
    "content" #>> '{profile,bannerImage}',
    "content" #>> '{profile,email}',
    "content" #>> '{profile,phone}',
    "content" #>> '{profile,location}'
FROM "portfolio_site_content"
WHERE "content" ? 'profile';

INSERT INTO "portfolio_profile_stats" ("profile_id", "position", "label", "value", "visible")
SELECT
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'label',
    "entry" ->> 'value',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" #> '{profile,stats}', '[]'::JSONB)
) WITH ORDINALITY AS "stats"("entry", "entry_order")
WHERE "site"."content" ? 'profile';

INSERT INTO "portfolio_social_links" ("profile_id", "position", "platform", "url", "label", "visible")
SELECT
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'platform',
    "entry" ->> 'url',
    "entry" ->> 'label',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" #> '{profile,socialLinks}', '[]'::JSONB)
) WITH ORDINALITY AS "links"("entry", "entry_order")
WHERE "site"."content" ? 'profile';

INSERT INTO "portfolio_skill_categories" ("id", "site_id", "position", "category", "visible")
SELECT
    ("entry_order")::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'category',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'skills', '[]'::JSONB)
) WITH ORDINALITY AS "categories"("entry", "entry_order");

WITH "skill_rows" AS (
    SELECT
        ("category_order" - 1)::INTEGER AS "category_position",
        ("skill_order" - 1)::INTEGER AS "skill_position",
        "skill"
    FROM "portfolio_site_content" AS "site"
    CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE("site"."content" -> 'skills', '[]'::JSONB)
    ) WITH ORDINALITY AS "categories"("category", "category_order")
    CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE("category" -> 'skills', '[]'::JSONB)
    ) WITH ORDINALITY AS "skills"("skill", "skill_order")
)
INSERT INTO "portfolio_skills" ("id", "category_id", "position", "name", "level", "visible")
SELECT
    row_number() OVER (ORDER BY "category_position", "skill_position")::INTEGER,
    "category_position" + 1,
    "skill_position",
    "skill" ->> 'name',
    ("skill" ->> 'level')::INTEGER,
    CASE WHEN "skill" ? 'visible' THEN ("skill" ->> 'visible')::BOOLEAN END
FROM "skill_rows";

WITH "skill_tools" AS (
    SELECT
        ("category_order" - 1)::INTEGER AS "category_position",
        ("skill_order" - 1)::INTEGER AS "skill_position",
        ("tool_order" - 1)::INTEGER AS "tool_position",
        "tool" #>> '{}' AS "tool_name"
    FROM "portfolio_site_content" AS "site"
    CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE("site"."content" -> 'skills', '[]'::JSONB)
    ) WITH ORDINALITY AS "categories"("category", "category_order")
    CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE("category" -> 'skills', '[]'::JSONB)
    ) WITH ORDINALITY AS "skills"("skill", "skill_order")
    CROSS JOIN LATERAL jsonb_array_elements(
        COALESCE("skill" -> 'tools', '[]'::JSONB)
    ) WITH ORDINALITY AS "tools"("tool", "tool_order")
)
INSERT INTO "portfolio_skill_tools" ("skill_id", "position", "name")
SELECT
    "portfolio_skills"."id",
    "skill_tools"."tool_position",
    "skill_tools"."tool_name"
FROM "skill_tools"
JOIN "portfolio_skills"
  ON "portfolio_skills"."category_id" = "skill_tools"."category_position" + 1
 AND "portfolio_skills"."position" = "skill_tools"."skill_position";

INSERT INTO "portfolio_education" (
    "id", "site_id", "position", "degree", "course", "institution",
    "duration", "location", "description", "visible"
)
SELECT
    ("entry" ->> 'id')::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'degree',
    "entry" ->> 'course',
    "entry" ->> 'institution',
    "entry" ->> 'duration',
    "entry" ->> 'location',
    "entry" ->> 'description',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'education', '[]'::JSONB)
) WITH ORDINALITY AS "education"("entry", "entry_order");

INSERT INTO "portfolio_projects" (
    "id", "site_id", "position", "title", "category", "description", "image",
    "year", "status", "live_url", "github_url", "featured", "visible"
)
SELECT
    ("entry" ->> 'id')::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'title',
    "entry" ->> 'category',
    "entry" ->> 'description',
    "entry" ->> 'image',
    "entry" ->> 'year',
    "entry" ->> 'status',
    "entry" ->> 'liveUrl',
    "entry" ->> 'githubUrl',
    ("entry" ->> 'featured')::BOOLEAN,
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'projects', '[]'::JSONB)
) WITH ORDINALITY AS "projects"("entry", "entry_order");

INSERT INTO "portfolio_project_technologies" ("project_id", "position", "name")
SELECT
    ("project" ->> 'id')::INTEGER,
    ("tech_order" - 1)::INTEGER,
    "technology" #>> '{}'
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'projects', '[]'::JSONB)
) AS "projects"("project")
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("project" -> 'tech', '[]'::JSONB)
) WITH ORDINALITY AS "technologies"("technology", "tech_order");

INSERT INTO "portfolio_experiences" (
    "id", "site_id", "position", "company", "location", "position_name",
    "duration", "type", "description", "visible"
)
SELECT
    ("entry" ->> 'id')::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'company',
    "entry" ->> 'location',
    "entry" ->> 'position',
    "entry" ->> 'duration',
    "entry" ->> 'type',
    "entry" ->> 'description',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'experience', '[]'::JSONB)
) WITH ORDINALITY AS "experiences"("entry", "entry_order");

INSERT INTO "portfolio_experience_achievements" ("experience_id", "position", "description")
SELECT
    ("experience" ->> 'id')::INTEGER,
    ("achievement_order" - 1)::INTEGER,
    "achievement" #>> '{}'
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'experience', '[]'::JSONB)
) AS "experiences"("experience")
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("experience" -> 'achievements', '[]'::JSONB)
) WITH ORDINALITY AS "achievements"("achievement", "achievement_order");

INSERT INTO "portfolio_testimonials" (
    "id", "site_id", "position", "name", "role", "image", "quote", "visible"
)
SELECT
    ("entry" ->> 'id')::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'name',
    "entry" ->> 'role',
    "entry" ->> 'image',
    "entry" ->> 'quote',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'testimonials', '[]'::JSONB)
) WITH ORDINALITY AS "testimonials"("entry", "entry_order");

INSERT INTO "portfolio_services" ("id", "site_id", "position", "title", "description", "visible")
SELECT
    ("entry" ->> 'id')::INTEGER,
    "site"."id",
    ("entry_order" - 1)::INTEGER,
    "entry" ->> 'title',
    "entry" ->> 'description',
    CASE WHEN "entry" ? 'visible' THEN ("entry" ->> 'visible')::BOOLEAN END
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'services', '[]'::JSONB)
) WITH ORDINALITY AS "services"("entry", "entry_order");

INSERT INTO "portfolio_service_features" ("service_id", "position", "label")
SELECT
    ("service" ->> 'id')::INTEGER,
    ("feature_order" - 1)::INTEGER,
    "feature" #>> '{}'
FROM "portfolio_site_content" AS "site"
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("site"."content" -> 'services', '[]'::JSONB)
) AS "services"("service")
CROSS JOIN LATERAL jsonb_array_elements(
    COALESCE("service" -> 'features', '[]'::JSONB)
) WITH ORDINALITY AS "features"("feature", "feature_order");

INSERT INTO "portfolio_settings" (
    "site_id", "header_template", "section_order", "hidden_sections",
    "custom_sections", "project_locations", "site_copy"
)
SELECT
    "id",
    COALESCE("content" #>> '{settings,headerTemplate}', 'floating'),
    COALESCE("content" #> '{settings,sectionOrder}', '["hero","about","skills","education","projects","services","experience","contact","footer"]'::JSONB),
    COALESCE("content" #> '{settings,hiddenSections}', '[]'::JSONB),
    COALESCE("content" #> '{settings,customSections}', '[]'::JSONB),
    COALESCE("content" #> '{settings,projectLocations}', '{}'::JSONB),
    COALESCE("content" #> '{settings,siteCopy}', '{}'::JSONB)
FROM "portfolio_site_content";

SELECT setval(
    pg_get_serial_sequence('portfolio_skill_categories', 'id'),
    COALESCE(MAX("id"), 1),
    COUNT(*) > 0
)
FROM "portfolio_skill_categories";

SELECT setval(
    pg_get_serial_sequence('portfolio_skills', 'id'),
    COALESCE(MAX("id"), 1),
    COUNT(*) > 0
)
FROM "portfolio_skills";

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

ALTER TABLE "portfolio_skills"
    ADD CONSTRAINT "portfolio_skills_level_check" CHECK ("level" BETWEEN 0 AND 100);

-- The legacy document is no longer authoritative after its normalized rows are created.
ALTER TABLE "portfolio_site_content" DROP COLUMN "content";

COMMIT;
