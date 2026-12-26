# Shared agent instructions

## Project

This repository contains Kabelo P. Matlakala's public portfolio and its
work-and-writing and database-backed content-admin experiences. It is a Next.js 15 Pages
Router application written in TypeScript and React 19, styled with Tailwind CSS.
The repository is the source of truth for code and committed defaults.
Approved admin edits are stored in PostgreSQL.

## Important paths

- `src/pages/`: Pages Router routes, including the host-aware home page,
  work-and-writing page, public article route, admin login, and API routes.
- `src/components/portfolio/`, `src/components/Header/`,
  `src/components/admin/`, and `src/components/ui/`: page sections, navigation,
  admin UI, and shared UI.
- `src/lib/constants.ts`: committed default portfolio content.
- `src/lib/content-store.ts`: Prisma-backed portfolio and article storage.
- `prisma/schema.prisma` and `prisma/migrations/`: database models and
  versioned migrations. See `database/README.md` before database work.
- `src/lib/portfolio-validation.ts`: runtime validation for portfolio content.
- `src/lib/auth.ts`: NextAuth credentials authentication for the admin.
- `docs/`: project, architecture, collaboration, and content guidance, plus
  existing admin guides.
- `.github/workflows/ci.yml`: checks for PRs into and pushes to `v1/dev`,
  `dev` and `next-portfolio`.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the routes, data flow,
auth boundaries, and known limitations. Read
[docs/CONTENT_WORKFLOW.md](docs/CONTENT_WORKFLOW.md) before changing portfolio
or article content, and [docs/COLLABORATION.md](docs/COLLABORATION.md) before
branching or handing work off.

## Local route conventions

Use `http://admin.localhost:3000/` for the admin dashboard and
`http://auth.localhost:3000/login` for sign-in. Keep
`http://localhost:3000/admin/login` as a redirect to the portfolio home.
See [the architecture guide](docs/ARCHITECTURE.md#canonical-local-admin-routes)
for session handling and host configuration.

## Header templates

The homepage supports Floating and Standard through
`settings.headerTemplate`. Keep branding and navigation shared. Preserve
Floating as the default for older content. Changes to templates must cover
the admin selector, validation, public rendering and persistence tests.

## Start every task by inspecting

1. Read this file and any more specific `AGENTS.md` in the relevant directory.
2. Read the relevant source, tests, docs, and current Git status before editing.
   Search for existing patterns and related callers; do not infer behavior from
   filenames alone.
3. Confirm the current branch and target branch. Work on a dedicated
   `feature/*` or `fix/*` branch based on the latest fetched `origin/v1/dev`.
   Target `v1/dev` for V1 task pull requests. Use the existing checkout.
4. Preserve all existing work, including untracked and ignored local data.
   Never reset, clean, overwrite, or stash changes that are not yours. If
   existing changes conflict with the task, stop and ask the maintainer.

## Development and verification

Use the repository's npm scripts and lockfile. Install dependencies with
`npm ci`. Run the checks relevant to the change:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

For changes that can affect content, routes, admin access, or public visibility,
also manually verify the affected flow where practical. Do not claim a check
passed unless it ran successfully; distinguish failures in existing code or
environment from failures caused by your changes.

Keep application changes focused, reviewable, and consistent with existing
patterns. Do not silently change dependencies, frameworks, data formats, auth,
or deployment architecture. Record important architectural decisions in
`docs/ARCHITECTURE.md` or the most relevant existing guide.

## Branch and change safety

- `v1/dev` is the active development branch. Promote reviewed work from
  `v1/dev` to `dev` for integration and staging, then from `dev` to
  `next-portfolio` for release review. A stable release to `main` needs
  separate maintainer authorization. See [the workflow](docs/COLLABORATION.md).
- Fetch and inspect remote state before basing work on `v1/dev`. Do not overwrite
  existing branches or uncommitted work.
- Never force-push, merge, promote branches, or deploy unless the maintainer
  explicitly authorizes that operation. Do not assume one branch synchronizes
  with another: synchronization requires deliberate Git operations and review.
- Never commit secrets, credentials, private Google Drive documents, historical
  CVs, or `.local-data/`. Do not add Google Drive integrations, MCP servers,
  databases, or application features as part of collaboration-only work.
- Never run migrations, reset a database, or mark a migration applied without
  verifying the target and following `database/README.md`. Test database writes
  only on a disposable local database or an explicitly approved development
  branch. Never expose hidden editor content in public page props.
- The maintainer separately controls Google Drive. Only content they supply or
  explicitly approve may be added to Git. Hidden UI content is not private if
  it is included in public page data.
- Surface inconsistencies, security concerns, and technical debt with concrete
  file or behavior evidence. Do not silently broaden scope.

## Completion report and handover

When finishing, report:

- The branch and concise summary of changes.
- Files changed and any behavior intentionally affected.
- Checks actually run and their outcomes.
- Known failures, limitations, risks, and outstanding work, distinguishing
  pre-existing issues from anything introduced.
- Any review feedback addressed or still needing maintainer input.

Leave changes on the task branch for review. Do not claim a pull request,
deployment, or merge exists unless it actually does.
