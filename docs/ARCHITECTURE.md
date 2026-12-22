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
- The admin dashboard for `admin.localhost`, `admin.127.0.0.1`, and
  `admin.kpmatlakala.co.za`.

The `admin` host redirects unauthenticated requests to `/admin/login`. The
public article route is a normal Pages Router path and does not perform the
same hostname check. Local and production hostnames are also referenced in
`src/components/Header/FloatingHeader.tsx` and
`src/components/portfolio/CTASection.tsx`. Local subdomain development and
production therefore depend on host resolution and deployment routing being
configured appropriately.

## Admin and authentication

- `src/pages/admin/login.tsx` submits a passcode through NextAuth's credentials
  provider.
- `src/lib/auth.ts` checks the server-side `ADMIN_PASSCODE` environment
  variable, uses a JWT session with an eight-hour maximum age, and configures
  the sign-in page.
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
  portfolio documents with Zod; schemas use passthrough behavior for supported
  objects.
- `src/lib/database.ts` lazily creates and caches a Prisma Client using
  `@prisma/adapter-neon` and the server-only pooled `DATABASE_URL`.
- `src/lib/content-store.ts` stores the portfolio document as JSONB in
  `portfolio_site_content` and merges it with committed defaults through
  Prisma. If no portfolio row exists, `PORTFOLIO_DATA` is used. Invalid stored
  portfolio data throws rather than silently falling back.
- Articles are stored in `portfolio_articles`; the database enforces unique
  slugs and public listing/slug lookups filter for `published` status.
- `prisma/schema.prisma` maps the existing PostgreSQL tables. Committed SQL
  migrations in `prisma/migrations/` manage future schema changes; the app
  never creates or alters tables on a content request. The initial baseline
  records the existing schema, including the table CHECK constraints Prisma
  does not model.
- Runtime queries use pooled `DATABASE_URL`; Prisma migrations use direct
  `DATABASE_URL_UNPOOLED`. The direct hostname must not contain `-pooler`.
- Admin authentication remains the existing NextAuth credentials/passcode
  flow. There are no users, credentials, or sessions stored in the database;
  Neon Auth is not enabled.
- `.local-data/` is not used by the current Prisma-backed application.
  Existing JSON files are not imported automatically and must be reviewed
  before any deliberate migration.
- Article create/update input in `src/pages/api/admin/articles/index.ts` is
  validated with Zod. Public listing and slug lookup filter for `published`
  status.

The root page serializes the full `portfolioData` object into server props for
each host, including the public portfolio. Rendering settings such as hidden
sections or items affect presentation; they are not an authorization boundary
or a way to keep data private. Never place private content in the portfolio
document.

The individual article route receives article props but not portfolio props,
so `_app.tsx` supplies the committed defaults to its portfolio context. Saved
portfolio overrides are not automatically used for that route. Articles have
no committed-default data source: admin edits are stored in the linked Neon
branch rather than Git, and a fresh database branch starts without articles.

## CMS and visual-builder capability boundary

The admin portal is an early CMS, not a fully self-managed site builder:

- `src/components/admin/PortfolioContentEditor.tsx` edits portfolio values
  represented by the existing content document. The website section manager
  supports ordering, showing/hiding, adding/removing supported sections, and
  creating custom heading-and-text sections.
- The editor can configure the fields in `settings.siteCopy.header` and
  `settings.siteCopy.footer`. On the public homepage, `src/pages/index.tsx`
  renders the single `FloatingHeader` implementation from
  `src/components/Header/FloatingHeader.tsx`; `src/components/Footer.tsx`
  renders the footer. There is no reusable header or footer template catalogue
  or admin template selector.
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
not infer these from the domains in source code. Existing `.local-data/`
content is not imported automatically and needs a deliberate, reviewed
migration if it must be retained.

The database schema and migration workflow are documented in
[`database/README.md`](../database/README.md). The reference
`database/schema.sql` is for an empty database only; use Prisma migrations for
existing environments.

When changing routes, auth, schemas, content shape, or storage, inspect all
related pages and API callers and update the applicable docs. Treat limitations
above as observed behavior to account for, not permission to introduce a new
database, integration, or feature without an approved task.
