# Architecture

## Stack and entry points

The site uses Next.js 15 with the Pages Router, React 19, TypeScript, Tailwind
CSS, NextAuth 4, and Zod. The package scripts are defined in `package.json`;
TypeScript uses the `@/*` alias for `src/*` in `tsconfig.json`.

- `src/pages/index.tsx` is the host-aware server-rendered entry point. It
  selects the main portfolio, work-and-writing experience, or admin dashboard
  from the request hostname.
- `src/pages/work-and-writing.tsx` renders project and published-article
  listings when composed by the home-page entry point. It also defines its own
  server props loader; the host-aware home page loads the props it passes to
  this component.
- `src/pages/articles/[slug].tsx` loads and renders an individual published
  article.
- `src/pages/_app.tsx` provides global styles, theme state, and
  `PortfolioDataContext`. Pages without `portfolioData` props use committed
  `PORTFOLIO_DATA` as the context default.
- `src/components/portfolio/` contains the public portfolio sections;
  `src/components/Header/` and `src/components/ui/` contain navigation and
  shared UI.

## Host-based routing

There is no Next.js rewrite or middleware for subdomains. `getServerSideProps`
in `src/pages/index.tsx` inspects the incoming `Host` header and renders:

- The regular portfolio for the primary host.
- Work and writing for `blogs.localhost`, `blogs.127.0.0.1`,
  `blogs.kpmatlakala.co.za`, and `www.blogs.kpmatlakala.co.za`.
- The admin dashboard for the host configured in `NEXTAUTH_URL`.

### Canonical local admin routes

- `http://admin.localhost:3000/` opens the admin dashboard.
- `http://auth.localhost:3000/login` displays the admin sign-in form.
- `http://localhost:3000/admin/login` redirects to the portfolio home.
  The legacy path on the admin host redirects to the sign-in page.

An unauthenticated admin request redirects to the auth host. The sign-in form
posts to the configured admin origin, which validates the browser's Origin
header, checks the passcode and rate limit, and issues a host-only NextAuth
session cookie on the admin host. The browser then returns to the dashboard.
NextAuth's session and sign-out API routes remain on the admin host.

`NEXTAUTH_URL` is the admin origin. By default the auth origin is derived by
replacing the leading `admin.` with `auth.`, and the public origin by removing
`admin.`. Set `PORTFOLIO_AUTH_ORIGIN` and `PORTFOLIO_PUBLIC_ORIGIN` for other
hostnames. Use HTTPS outside localhost. Production requires DNS and routing
for the configured hosts. Only the configured auth origin may submit the
sign-in form to the admin host.

The public article route is a normal Pages Router path and does not perform the
same hostname check. Local and production hostnames are also referenced in
`src/components/Header/FloatingHeader.tsx` and
`src/components/portfolio/CTASection.tsx`. Local subdomain development and
production therefore depend on host resolution and deployment routing being
configured appropriately.

## Admin and authentication

- `src/pages/login.tsx` displays the form on the auth host.
- `src/pages/api/admin-auth/login.ts` verifies the origin and passcode, then
  issues the NextAuth session cookie on the admin host.
- `src/pages/admin/login.tsx` redirects legacy links.
- `src/lib/admin-credentials.ts` checks the server-side `ADMIN_PASSCODE`.
  `src/lib/auth.ts` configures NextAuth's JWT session with an eight-hour
  maximum age and the sign-in page.
- `src/pages/api/auth/[...nextauth].ts` exposes the NextAuth handler.
- `src/pages/index.tsx` checks the session before returning admin page props.
- `src/components/admin/AdminDashboard.tsx` manages site content and articles.
  Its UI sends requests to the admin APIs.
- Every handler in `src/pages/api/admin/` checks the NextAuth session. Site
  content is read or saved at `/api/admin/site-content`; article list/create
  and delete use `/api/admin/articles` and `/api/admin/articles/[id]`.

The passcode is read from the server-side `ADMIN_PASSCODE` environment
variable. It remains a single shared credential rather than a general
production identity system. Database connectivity is not an authentication
mechanism; admin APIs continue to require a NextAuth session.

## Content model, validation, and storage

- `src/lib/constants.ts` exports `PORTFOLIO_DATA`, the committed default
  portfolio content.
- `src/lib/portfolio-data.ts` derives the `PortfolioData` type from that
  constant. `src/lib/portfolio-validation.ts` validates submitted/stored
  portfolio documents with Zod. Public projection strips unknown fields.
- `src/lib/database.ts` lazily creates and caches a Prisma Client using
  `@prisma/adapter-pg` and the server-only `DATABASE_URL`. Neon pooled URLs
  and standard PostgreSQL connection strings are supported.
- `src/lib/content-store.ts` stores profile, skills, education, projects,
  experience, testimonials, and services in normalized relational tables.
  Ordered nested values are separate rows with position columns. Sections, navigation
  and active image sources have their own tables. Flexible site copy remains
  JSONB in `portfolio_settings`. Each portfolio save also appends a private
  snapshot to `portfolio_revisions` in the same transaction. Prisma reads
  and writes these rows while preserving the existing portfolio document API
  shape. If no portfolio row exists, `PORTFOLIO_DATA` remains the fallback.
  Invalid stored portfolio data throws rather than silently falling back.
- Articles are stored in `portfolio_articles`; the database enforces unique
  slugs and public listing/slug lookups filter for `published` status.
- `prisma/schema.prisma` defines the PostgreSQL models. Committed SQL
  migrations in `prisma/migrations/` manage schema changes; the app never
  creates or alters tables on a content request. The normalization migration
  archives and backfills a legacy JSONB record before removing that column.
  The CMS migration separates menus and layout from copy and prepares the
  tables described in [the database guide](../database/README.md). SQL CHECK
  constraints not represented in Prisma are preserved in the migrations and
  fresh-database reference SQL.
- Runtime queries use `DATABASE_URL`; Prisma migrations use direct
  `DATABASE_URL_UNPOOLED`. A Neon direct hostname must not contain `-pooler`.
- Admin authentication uses a passcode and NextAuth JWT sessions. There are no users, credentials, or sessions stored in the database;
  Neon Auth is not enabled. Shared login counters are stored in
  `admin_login_rate_limits` and fail closed when unavailable.
- Portfolio saves check the integer content version and return HTTP 409 on
  conflict. The editor retains unsaved changes so they can be reconciled.
- `.local-data/` is not used by request-time storage. The one-time
  `portfolio:import` command can seed a database from
  `.local-data/portfolio.json`; it validates the file and refuses to overwrite
  an existing portfolio row. Article JSON is not imported.
- Article create/update input in `src/pages/api/admin/articles/index.ts` is
  validated with Zod. Public listing and slug lookup filter for `published`
  status.

Public routes use `src/lib/public-portfolio.ts` to remove hidden records,
hidden sections and unknown editor fields from server props. Authenticated
admin routes receive the full document. Committed defaults remain public in
the repository and client bundle. Never commit private data.
Public rendering currently requires a working database. A committed-default
fallback could re-expose content hidden in the database, so no automatic
fallback is used.

The individual article route receives sanitized portfolio props alongside the
article, so saved public copy is reflected on the page. Articles have
no committed-default data source: admin edits are stored in the linked Neon
branch rather than Git, and a fresh database branch starts without articles.

## CMS and visual-builder capability boundary

The admin portal is an early CMS, not a fully self-managed site builder:

- `src/components/admin/PortfolioContentEditor.tsx` edits portfolio values
  represented by the existing content document. The dashboard owns section
  selection and a collapsible Website content sidebar submenu, using the
  editor's shared section catalogue. One editor renders inline at a time;
  repeated section cards and modal navigation are removed. Unsaved values
  remain in dashboard state when changing sections or tabs. The website section manager
  supports ordering, showing/hiding, adding/removing supported sections, and
  creating custom heading-and-text sections.
- The editor can configure the fields in `settings.siteCopy.header` and
  `settings.siteCopy.footer`. The header selector stores
  `settings.headerTemplate` in the portfolio document. The public header shares
  its branding, navigation and menu across Floating and Standard. Both stay
  fixed at the top and share navigation, menu interactions, and active-section
  state. Floating retains its detached logo, navigation pill and circular menu;
  Standard uses an opaque, full-width surface and centered links that compact
  when scrolling. `src/lib/header-templates.ts` defines the catalogue and
  defaults missing or unknown stored values to Floating. The API rejects
  unsupported selections. The homepage layers Hero behind About with a
  geometry-driven scroll transition only when both sections are visible and
  adjacent in the CMS section order and the browser-local parallax option is
  enabled. The top of About's incoming background blurs and reveals the banner
  briefly before becoming opaque; About copy is left-aligned in a 60%-width
  column on desktop. Both local motion
  options default on. Disabling the override restores
  normal flow under reduced motion. Legacy site-copy effects fields remain
  compatible with stored documents but no longer control public motion.
  `src/components/Footer.tsx` renders the footer.
  Footer template selection is not implemented.
- The theme toggle in `src/components/ui/ToggleTheme.tsx` cycles through light,
  dark, and system modes. `src/components/ui/ThemeProvider.tsx` saves that
  visitor's choice in browser `localStorage` under `ui-theme`; it is not an
  admin-managed site theme saved in the portfolio document.
- Website content is edited in admin state and explicitly saved through
  `/api/admin/site-content`. There is no isolated visual builder preview or
  draft design configuration separate from the current content document.
- The article editor supports drafts and publishing, but a public view link is
  offered only for published articles. There is no draft preview mode.

These are observations of the current code, not constraints on the product
vision. Proposed template selection, design previews, and other visual-builder
capabilities are described in [docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md).

## Deployment assumptions and limitations

The repository has no checked-in deployment manifest or deployment workflow.
Hosting the admin editor requires deliberate configuration of Neon connection
strings, production secrets, host/subdomain routing, and the NextAuth URL; do
not infer these from the domains in source code. `.local-data/` is never
imported automatically. The explicit portfolio importer requires operator
confirmation and refuses to overwrite an existing portfolio row; verify the
database target before running it.

The database schema and migration workflow are documented in
[`database/README.md`](../database/README.md). The reference
`database/schema.sql` is for an empty database only; use Prisma migrations for
existing environments.

When changing routes, auth, schemas, content shape, or storage, inspect all
related pages and API callers and update the applicable docs. Treat limitations
above as observed behavior to account for, not permission to introduce a new
database, integration, or feature without an approved task.

## Header and landing transition

Client composition, geometry, reduced motion and local UI verification are detailed
in [UI transitions](UI_TRANSITIONS.md). Server routing and CMS persistence retain
their existing boundaries.


## Browser-local settings

The public quick-access drawer has Menu and Settings tabs. Switching tabs
replaces the drawer body without changing the URL, page position, or shared
header. `BrowserMotionSettings` renders the controls inside the Settings panel.
There is no separate Settings page or server loader. Preferences are never
sent to the content API. `MotionPreferenceProvider` is mounted in `_app.tsx` and saves
`parallaxEnabled` and `ignoreReducedMotion` under
`portfolio-motion-preferences:v1` in localStorage. `BrowserMotionSettings` edits them
immediately; `PortfolioLanding` reads them. Both default on independently of
legacy CMS effects values.

Reloads and fresh tabs on the same origin retain these choices. Storage events
update other open tabs. Different browsers and origins (including admin/public
subdomains) have independent preferences. Invalid storage values fall back to
typed defaults; unavailable storage leaves controls usable for the current
page session and displays a persistence notice. No database migration is used.
