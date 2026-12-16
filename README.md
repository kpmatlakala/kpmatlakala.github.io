# Kabelo P. Matlakala Portfolio

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `ADMIN_PASSCODE` and `NEXTAUTH_SECRET` in `.env.local`.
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

## Deployment

The `.local-data/` file store is designed for local development. Hosting
providers with ephemeral or read-only filesystems may discard or reject these
changes; switch to a persistent database or content service before deploying
the admin editor for production use.
