# Kabelo P. Matlakala Portfolio

This repository contains the Next.js portfolio, work-and-writing pages, and
passcode-protected local content editor.

## Onboarding

Before contributing, read:

- [Shared agent and contributor instructions](AGENTS.md)
- [Project context and positioning](docs/PROJECT_CONTEXT.md)
- [Application architecture and limitations](docs/ARCHITECTURE.md)
- [Database design and migration guide](database/README.md)
- [Portfolio CMS and visual site builder roadmap](docs/PRODUCT_ROADMAP.md)
- [Collaboration and branch workflow](docs/COLLABORATION.md)
- [Approved content workflow](docs/CONTENT_WORKFLOW.md)
- [Admin dashboard guide](docs/ADMIN_DASHBOARD.md)
- [Admin editor guide](docs/ADMIN_EDITOR_GUIDE.md)

Start a new task by checking the worktree and current branch, reading the
relevant source and documentation, and creating a dedicated `feature/*` or
`fix/*` branch from the latest fetched `dev`. Preserve existing work and ask
the maintainer if it conflicts with the task. Do not force-push, merge, promote,
or deploy without explicit authorization.

## Local development

1. Install the locked dependencies with `npm ci`; the postinstall script
   generates the Prisma client.
2. Link a Neon project and development branch with the Neon CLI, then run
   `neon deploy` to populate `.env.local`. The app uses pooled `DATABASE_URL`
   for runtime queries and direct (non-pooled) `DATABASE_URL_UNPOOLED` for
   migrations; confirm its hostname does not contain `-pooler`. Set a private
   `ADMIN_PASSCODE`, a strong `NEXTAUTH_SECRET`, and the appropriate local
   `NEXTAUTH_URL`. Never commit `.env.local` or share these values. For
   example, generate a secret locally with
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
3. Apply Prisma migrations on a development branch with
   `npm run prisma:migrate:dev`, then start the app with `npm run dev`. Do not
   run development migrations against production.

The app is available at:

- Portfolio: `http://localhost:3000`
- Projects and articles: `http://blogs.localhost:3000`
- Admin dashboard: `http://admin.localhost:3000`

The admin dashboard stores portfolio content and articles in the linked Neon
Postgres branch through Prisma. Schema changes are managed through reviewed
Prisma migrations; the app does not create database tables at runtime.
Existing `.local-data/` files are not imported automatically. Review and
deliberately migrate any needed local content.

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
npm run build
```

Pull requests into `dev` and pushes to `dev` run these checks in GitHub Actions
after installing dependencies with `npm ci`. Report only checks that actually
ran and include their results.

## Deployment

The app uses Prisma with `@prisma/adapter-neon` and pooled `DATABASE_URL` for
runtime queries. Prisma migrations use direct `DATABASE_URL_UNPOOLED`. Keep
both URLs private. Admin authentication remains the existing NextAuth
credentials/passcode flow; it does not use Neon Auth. Production deployment
also requires the production `ADMIN_PASSCODE`, `NEXTAUTH_SECRET`,
`NEXTAUTH_URL`, database connectivity, and correct hostname routing.
