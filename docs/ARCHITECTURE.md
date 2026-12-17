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

The passcode setup and local JSON store are documented as local-development
facilities in `README.md`; they are not a general production security or
persistence guarantee.

## Content model, validation, and storage

- `src/lib/constants.ts` exports `PORTFOLIO_DATA`, the committed default
  portfolio content.
- `src/lib/portfolio-data.ts` derives the `PortfolioData` type from that
  constant. `src/lib/portfolio-validation.ts` validates submitted/stored
  portfolio documents with Zod; schemas use passthrough behavior for supported
  objects.
- `src/lib/content-store.ts` reads optional `.local-data/portfolio.json` and
  merges supported settings with committed defaults. If that file does not
  exist, the committed defaults are used. Invalid stored portfolio data throws
  rather than silently falling back.
- Articles are read from `.local-data/articles.json`; if absent, the store
  returns an empty list. Admin changes write files under `.local-data/`, which
  `.gitignore` excludes. The article write queue serializes writes in one
  process; it is not a cross-process locking mechanism.
- Article create/update input in `src/pages/api/admin/articles/index.ts` is
  validated with Zod. Public listing and slug lookup filter for `published`
  status.

The root page serializes the full `portfolioData` object into server props for
each host, including the public portfolio. Rendering settings such as hidden
sections or items affect presentation; they are not an authorization boundary
or a way to keep data private. Never place private content in the portfolio
document.

The individual article route receives article props but not portfolio props,
so `_app.tsx` supplies the committed defaults to its portfolio context. Local
portfolio overrides are not automatically used for that route. Articles
currently have no committed-default data source: local admin edits are not
versioned, and a fresh checkout without `.local-data/articles.json` has no
articles.

## Deployment assumptions and limitations

The README explicitly describes `.local-data/` as a local-development store
that may be lost or unavailable on ephemeral or read-only hosting. The
repository has no checked-in deployment manifest or deployment workflow.
Hosting the admin editor requires deliberate decisions about persistent,
concurrent storage, production secrets, host/subdomain routing, and the
NextAuth URL; do not infer these from the domains in source code.

When changing routes, auth, schemas, content shape, or storage, inspect all
related pages and API callers and update the applicable docs. Treat limitations
above as observed behavior to account for, not permission to introduce a new
database, integration, or feature without an approved task.
