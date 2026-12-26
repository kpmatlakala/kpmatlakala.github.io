# Kabelo P. Matlakala Portfolio

This repository contains the Next.js portfolio, work-and-writing pages, and
passcode-protected, PostgreSQL-backed content editor.

## Onboarding

Before contributing, read:

- [Shared agent and contributor instructions](AGENTS.md)
- [Project context and positioning](docs/PROJECT_CONTEXT.md)
- [Application architecture and limitations](docs/ARCHITECTURE.md)
- [Database design and migration guide](database/README.md)
- [Portfolio CMS and visual site builder roadmap](docs/PRODUCT_ROADMAP.md)
- [Collaboration and branch workflow](docs/COLLABORATION.md)
- [Approved content workflow](docs/CONTENT_WORKFLOW.md)
- [V1 admin portal audit and priorities](docs/ADMIN_PORTAL_AUDIT.md)
- [Admin dashboard guide](docs/ADMIN_DASHBOARD.md)
- [Admin editor guide](docs/ADMIN_EDITOR_GUIDE.md)

Start a new task by checking the worktree and current branch, reading the
relevant source and documentation, and creating a dedicated `feature/*` or
`fix/*` branch from the latest fetched `origin/v1/dev`. Open V1 task PRs
against `v1/dev`. Reviewed changes flow from `v1/dev` to `dev` for staging,
then to `next-portfolio` for release review. A stable release to `main`
requires separate approval. Preserve existing work and ask
the maintainer if it conflicts with the task. Do not force-push, merge, promote,
or deploy without explicit authorization.

## Local development

1. Use Node 22.12 or newer in the 22 line, or Node 24. Install the locked
   dependencies with `npm ci`; the postinstall script
   generates the Prisma client.
2. Link a Neon project and development branch with the Neon CLI, then run
   `neon deploy` to populate `.env.local`. The app uses pooled `DATABASE_URL`
   for runtime queries and direct (non-pooled) `DATABASE_URL_UNPOOLED` for
   migrations; confirm its hostname does not contain `-pooler`. Set a private
   `ADMIN_PASSCODE`, a strong `NEXTAUTH_SECRET`, and the appropriate local
   `NEXTAUTH_URL` (the admin origin). Optionally set `PORTFOLIO_AUTH_ORIGIN`
   and `PORTFOLIO_PUBLIC_ORIGIN` for custom hosts. Never commit `.env.local` or share these values. For
   example, generate a secret locally with
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
3. Review the migrations and follow [the database guide](database/README.md)
   before applying them to a development database with
   `npm run prisma:migrate:deploy`. Start the app with `npm run dev`.
   Reserve `prisma:migrate:dev` for creating migrations on a development
   database. Never run it against production.

The app is available at:

- Portfolio: `http://localhost:3000`
- Projects and articles: `http://blogs.localhost:3000`
- Admin dashboard: `http://admin.localhost:3000/`
- Admin sign-in: `http://auth.localhost:3000/login`

Open the admin dashboard directly. If you are signed out, it redirects to the
sign-in address. The old primary-host `/admin/login` path redirects to the
portfolio home. The same path on the admin host redirects to sign-in.

The app requires a Node.js server for server-rendered pages and API routes.
Static-only hosting cannot run the admin API or database queries.

The admin dashboard stores normalized portfolio content and articles in the
linked Neon Postgres branch through Prisma. Navigation and sections use
ordered rows. Flexible site copy and private revisions use JSONB. Schema changes are managed through reviewed Prisma migrations; the app
does not create database tables at runtime. A verified development database
can be seeded from `.local-data/portfolio.json` with
`npm run portfolio:import -- --confirm-import`. The importer validates the
document and refuses to overwrite existing portfolio data; it does not import
articles.

See [database/README.md](database/README.md) for the data model, reference SQL,
connection guidance, and migration workflow. `database/schema.sql` is intended
for an empty database only, not for modifying an existing Neon branch.

The admin dashboard is protected by `ADMIN_PASSCODE`. Keep it and
`NEXTAUTH_SECRET` private and server-side. The single-passcode login is a
limited admin authentication model; database storage does not make it a
general production identity system.

## Verification

Run the TypeScript check, linter, and production build before proposing
application changes:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

GitHub Actions runs Verify for pull requests targeting `v1/dev`, `dev` or
`next-portfolio` and for pushes to each of those branches. It installs locked
dependencies, checks types and lint, applies migrations to disposable
PostgreSQL, runs the test suite, builds and exercises authenticated HTTP flows.
See [the branch workflow](docs/COLLABORATION.md) for promotion steps.

If migration `20261223000000_normalize_portfolio_content` failed at
`site_id`, follow [the recovery guide](database/README.md#recover-the-failed-normalization-migration)
before retrying.

## Deployment

The app uses Prisma with `@prisma/adapter-pg` and `DATABASE_URL` for runtime
queries. Neon pooled URLs are supported. Prisma migrations use direct
`DATABASE_URL_UNPOOLED`. Keep
both URLs private. Admin authentication remains the existing NextAuth
credentials/passcode flow; it does not use Neon Auth. Production deployment
also requires the production `ADMIN_PASSCODE`, `NEXTAUTH_SECRET`,
`NEXTAUTH_URL` (the HTTPS admin origin), database connectivity, and correct
hostname routing. Configure `PORTFOLIO_AUTH_ORIGIN` and
`PORTFOLIO_PUBLIC_ORIGIN` if the derived production hosts differ. Route the
auth and admin hosts to the same application and preserve the request host.
Apply reviewed migrations before deploying the updated application. See the
[database guide](database/README.md) for baselining, backups and recovery.
