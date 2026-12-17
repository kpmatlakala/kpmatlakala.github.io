# Kabelo P. Matlakala Portfolio

This repository contains the Next.js portfolio, work-and-writing pages, and
passcode-protected local content editor.

## Onboarding

Before contributing, read:

- [Shared agent and contributor instructions](AGENTS.md)
- [Project context and positioning](docs/PROJECT_CONTEXT.md)
- [Application architecture and limitations](docs/ARCHITECTURE.md)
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

1. Install the locked dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and set a private `ADMIN_PASSCODE`, a
   strong `NEXTAUTH_SECRET`, and the appropriate local `NEXTAUTH_URL`. Never
   commit `.env.local` or share these values. For example, generate a secret
   locally with
   `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
3. Start the app with `npm run dev`.

The app is available at:

- Portfolio: `http://localhost:3000`
- Projects and articles: `http://blogs.localhost:3000`
- Admin dashboard: `http://admin.localhost:3000`

The admin dashboard stores portfolio content and articles as JSON files in
`.local-data/`. The folder is created automatically when content is first
saved, persists across local restarts, and is excluded from Git. Keep a backup
of this folder if you want to preserve your locally managed content.

The admin dashboard is protected by `ADMIN_PASSCODE`. Keep it and
`NEXTAUTH_SECRET` private and server-side. This single-passcode login and
file-backed store are intended for local testing and development.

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

The `.local-data/` file store is designed for local development. Hosting
providers with ephemeral or read-only filesystems may discard or reject these
changes; switch to a persistent database or content service before deploying
the admin editor for production use.
