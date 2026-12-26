-- Run in the Neon SQL Editor on the branch where normalization failed.
-- Returned values contain metadata only.
WITH residual AS (
  SELECT array_agg(relname ORDER BY relname) AS objects
  FROM pg_class WHERE relnamespace = 'public'::regnamespace
    AND relname IN (
      'portfolio_revisions',
      'portfolio_profiles',
      'portfolio_profile_stats',
      'portfolio_social_links',
      'portfolio_skill_categories',
      'portfolio_skills',
      'portfolio_skill_tools',
      'portfolio_education',
      'portfolio_projects',
      'portfolio_project_technologies',
      'portfolio_experiences',
      'portfolio_experience_achievements',
      'portfolio_testimonials',
      'portfolio_services',
      'portfolio_service_features',
      'portfolio_settings',
      'portfolio_sections',
      'portfolio_navigation_items',
      'portfolio_drafts',
      'portfolio_media_assets',
      'portfolio_credentials',
      'portfolio_documents',
      'portfolio_pages',
      'portfolio_tags',
      'portfolio_article_tags'
    )
), history AS (
  SELECT
    count(*) FILTER (WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL
      AND migration_name IN ('20261220120000_baseline','20261222000000_admin_hardening')) AS earlier_applied,
    count(*) FILTER (WHERE finished_at IS NULL AND rolled_back_at IS NULL
      AND migration_name = '20261223000000_normalize_portfolio_content'
      AND logs LIKE '%42703%' AND logs LIKE '%site_id%') AS expected_failure,
    count(*) FILTER (WHERE rolled_back_at IS NULL) AS active_records
  FROM public._prisma_migrations
), legacy AS (
  SELECT EXISTS (SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'portfolio_site_content'
      AND column_name = 'content' AND data_type = 'jsonb') AS has_legacy_json,
    (SELECT count(*) FROM public.portfolio_site_content) AS site_rows
)
SELECT current_database() AS database_name, earlier_applied, expected_failure,
       has_legacy_json, site_rows, objects AS partial_objects,
       CASE WHEN earlier_applied = 2 AND expected_failure = 1 AND active_records = 3
                  AND has_legacy_json AND objects IS NULL
            THEN 'READY_FOR_RETRY' ELSE 'STOP_AND_REVIEW' END AS recovery
FROM residual, history, legacy;
