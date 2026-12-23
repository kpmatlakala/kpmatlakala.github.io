# Portfolio database

The application uses Prisma 7 with the PostgreSQL driver adapter. Neon is the
current host. Other PostgreSQL hosts can be used with their supported connection
strings, TLS settings and network access.

## Source of truth

- `prisma/schema.prisma` defines the models.
- `prisma/migrations/` contains the application migration history.
- [schema.sql](schema.sql) is a readable reference for a fresh database. It does
  not create Prisma migration history. Prefer Prisma migrations for setup and
  upgrades. Do not run the reference script on an existing database.

## Tables

| Table | Purpose |
| --- | --- |
| `portfolio_site_content` | Singleton at ID 1, update timestamp and integer version for optimistic conflict detection. |
| `portfolio_profiles`, `portfolio_profile_stats`, `portfolio_social_links` | Profile attributes and ordered stats/social links. |
| `portfolio_skill_categories`, `portfolio_skills`, `portfolio_skill_tools` | Ordered skill categories, skills, and their tool lists. |
| `portfolio_education`, `portfolio_projects`, `portfolio_project_technologies` | Education entries, projects, and ordered technology lists. |
| `portfolio_experiences`, `portfolio_experience_achievements` | Experience entries and ordered achievement lists. |
| `portfolio_testimonials`, `portfolio_services`, `portfolio_service_features` | Testimonials, services, and ordered service feature lists. |
| `portfolio_settings` | Flexible section/layout configuration and site copy as JSONB; header template is a dedicated field. |
| `portfolio_articles` | Article records with unique slugs and a database constraint allowing draft or published status. |
| `admin_login_rate_limits` | Shared, expiring login-attempt counters. Optional IP keys are HMAC hashes. |

Portfolio content is stored relationally, with positions preserving the
document's array order. The settings table retains JSONB only for flexible
settings structures. The content API assembles these rows into the existing
portfolio document shape, so the editor and public projection keep their
current contract. The singleton row holds only the update timestamp and
version.

The committed `PORTFOLIO_DATA` remains the fallback when no portfolio row has
been saved. To seed a new database from the ignored local file, verify the
database target, apply migrations, then run
`npm run portfolio:import -- --confirm-import`. The command validates
`.local-data/portfolio.json` and refuses to run if a portfolio row already
exists. It does not import articles. Never commit `.local-data/`.

Article timestamps and portfolio update timestamps retain the existing text
format. Prisma does not model the singleton-ID, skill-level, or article-status
SQL CHECK constraints; the committed migrations and reference SQL include
them.

## Connections and authentication

- Set `DATABASE_URL` to the runtime PostgreSQL connection string. For Neon,
  use the pooled connection string.
- Set `DATABASE_URL_UNPOOLED` to a direct connection string for Prisma CLI
  migrations. For Neon, copy it from the same branch with pooling disabled.
- Keep `ADMIN_PASSCODE`, `NEXTAUTH_SECRET` and `NEXTAUTH_URL` in server-side
  environment configuration. NextAuth uses a single shared passcode and JWT
  sessions. Neon Auth is not enabled.
- Keep secrets out of Git, logs and screenshots. Rotate exposed credentials and
  update all local, CI and hosting secret stores.

The runtime uses `@prisma/adapter-pg` with a pool capped at five connections per
process. Review connection limits and TLS settings with the chosen host.
The CLI reads `DATABASE_URL_UNPOOLED` from the process environment or the
local environment files configured in `prisma.config.ts`. A process variable
takes precedence over a file value.

## Development

1. Install Node 22.12 or newer in the 22 line, or Node 24.
2. Install dependencies with `npm ci`.
3. Configure the two URLs for a disposable development database or Neon branch.
   Check the target before any migration command.
4. Review the migration files, then run `npm run prisma:migrate:deploy` to apply
   committed migrations to a fresh or already tracked development database.
5. Run `npx prisma migrate status`, `npm test` and `npm run dev`.

For a new schema change, use `npm run prisma:migrate:dev` only on a development
database. It may create a shadow database and can request a reset when it finds
drift. Stop and investigate any reset prompt for a database containing data.

## Existing databases and baselining

Before deploying to an existing database, take a recoverable backup or create a
snapshot branch and verify the target. Check `npx prisma migrate status` and
inspect the actual tables, indexes, CHECK constraints and migration history.

The baseline migration `20261220120000_baseline` creates the original tables.
If those tables already exist without migration history, compare the live
schema with the baseline SQL first. Prisma schema diffs do not show every
database feature, including CHECK constraints. Only after verifying an exact
match should an operator mark that baseline applied with

~~~bash
npx prisma migrate resolve --applied 20261220120000_baseline
~~~

This records history and does not create the baseline tables. Never mark the
new hardening migration applied unless its changes are already present and
verified. If the database differs, stop and prepare a reviewed reconciliation
plan. An empty database should use `migrate deploy` without baselining.

## Deployment and recovery

1. Verify the target and backup, and rehearse the migration on a separate branch.
2. Review pending SQL and run `npm run prisma:migrate:deploy` with that
   environment's direct URL. The admin hardening migration adds the content
   version and login-limit table; the portfolio normalization migration
   backfills any legacy JSON document into relational tables before removing
   the JSON column. Deploy migrations before the updated app.
3. Check migration status and test sign-in, content saving and published articles.
4. If an upgrade fails, inspect migration history and logs before retrying.
   Restore from a tested backup or use a reviewed forward migration as needed.
   Never reset a production database to resolve drift.

## Login limits and content conflicts

Login attempts are counted in PostgreSQL across app instances. The limit is
30 attempts per 15 minutes globally. Successful attempts count too. Setting
`TRUST_PROXY_HEADERS=true` also enables a limit of five attempts per IP in the
same window. Enable it only when a trusted ingress overwrites
`X-Forwarded-For` with the real client address. Otherwise leave it disabled.
Login fails closed if the database limiter is unavailable. The global limit
can temporarily block legitimate sign-in during an attack.

Expired IP buckets are removed opportunistically after 24 hours. For a firm
retention schedule, arrange periodic deletion of rows whose `reset_at` is older
than 24 hours. Protect the table and the authentication secret.

Portfolio saves compare the editor's version with the stored version. A
conflicting save returns HTTP 409. Preserve your unsaved changes, reload the
latest content, and reconcile the edits before saving again.

## Verification

`npm test` runs public-projection tests. With `RUN_DATABASE_TESTS=1` and
`DATABASE_URL` pointing to a disposable local database named `portfolio_test`,
it also runs PostgreSQL tests that delete test data. Apply migrations first.
After building, `npm run test:http` exercises the production server, sign-in,
authorization, conflicts and article lifecycle against the same disposable
database. These commands must never target a real content database.
