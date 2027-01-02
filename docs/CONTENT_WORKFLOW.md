# Content workflow

## Approval and source of truth

Google Drive is separately controlled by the maintainer. There is no Drive
integration or automatic synchronization in this repository. The maintainer
manually supplies or explicitly approves every item of content before it is
added to Git or made public.

Keep private Drive documents, credentials, historical CVs, and other private
personal information out of Git and public documentation. Do not commit
`.local-data/`; it is runtime/local state and is excluded by `.gitignore`.
Environment files and Neon connection strings are also private and excluded
from Git. Database storage does not replace content review or Git approval.

## Portfolio content

Committed portfolio defaults live in `src/lib/constants.ts` as
`PORTFOLIO_DATA`. To publish an approved change:

1. Obtain the maintainer's supplied or explicit approval for the exact public
   wording and any facts, metrics, dates, links, or images.
2. Update the committed default content and, when needed, the related types,
   validation schema, UI, and documentation in a focused task branch.
3. Run TypeScript, lint, build, and any relevant manual rendering checks.
4. Submit the change to `dev` for review; do not deploy it yourself.

The admin editor saves portfolio values in normalized tables in the linked
database; `portfolio_site_content` tracks the singleton version and update
time. Navigation and sections use ordered rows. Flexible copy uses JSONB. The content store uses
committed defaults when no portfolio row exists and fills missing settings in
saved documents. Admin edits do not update `src/lib/constants.ts` or GitHub
and are not a substitute for review or Git approval. Copy only explicitly
approved content into the committed source through a reviewed change when
that is the approved publishing path.

To seed a database from the ignored local `.local-data/portfolio.json`, first
verify the configured `DATABASE_URL` points to the intended development
branch, apply the Prisma migrations, and run
`npm run portfolio:import -- --confirm-import`. The command validates the
portfolio document and refuses to overwrite an existing portfolio row.

## Articles and public visibility

The admin editor saves articles in the `portfolio_articles` table in the
linked Neon branch. A fresh database starts with no articles; there is no
committed article-default file or automatic import from legacy
`.local-data/articles.json`. Do not commit or automatically upload local JSON
as a shortcut. Review any content and get approval before a deliberate
migration.

Published articles are returned by the public listing and slug lookup; drafts
are filtered out. Public routes project the portfolio document before sending
page props, excluding hidden items and unknown fields. Committed defaults are
public in Git and the client bundle. Keep private data out of the repository.

The admin article library currently supports create, edit, search, status
filtering, draft/published state, and delete. Publishing makes an article
eligible for the public Work & Writing list and article route. The admin view
link is only rendered for published articles; drafts do not have a preview
route. The article content is plain text split into paragraphs on the public
page.

## Design and settings

Header navigation and branding copy, footer text, project placement, section
order, visibility, and custom text sections are part of the portfolio settings
document. A save through the admin portal writes the Neon portfolio record,
not the committed defaults or GitHub.

The header template is stored in `settings.headerTemplate`. Select Floating or
Standard under Header & navigation and save to publish the change. Both use
the same copy, navigation, fixed positioning, and menu interactions. Floating
uses a detached logo, navigation pill and circular menu; Standard uses a solid
full-width bar with centered links that compacts while scrolling. When Hero
and About are visible next to each other in section order, scrolling layers
About over a slowly receding Hero; hidden or reordered sections retain normal
flow. Parallax and Ignore reduced-motion preference are local browser options
under Settings in the public quick-access menu. Both default on, take effect
immediately, and save only to browser localStorage. They do not publish content
or use the admin content API. Legacy site-copy effects values are retained for
compatibility but no longer control public motion. Footer
template selection is not yet available. The visitor theme toggle stores that
visitor's light/dark/system
preference in browser `localStorage`, not as a site-wide admin setting. There
is no saved visual preview/draft configuration. See
[docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md) for proposed separate work.

## Database migrations

Schema changes must use reviewed Prisma migrations. The relational tables
preserve the existing portfolio API document shape. Each portfolio save
also writes a private JSONB revision. History includes hidden content and
is separate from publishing or reverting a snapshot. Use
`DATABASE_URL_UNPOOLED` with a direct connection for migration
commands, and work on a development branch before production. Existing
`.local-data/articles.json` is not imported. Review and approve content before
any deliberate data migration.
See [`database/README.md`](../database/README.md) for the schema and workflow.

## Content review checklist

- Confirm approval for public claims and supplied assets.
- Check that no private source document, credential, or historical CV is
  included.
- Check rendered public pages and page data implications; do not rely on a
  hidden control to protect information.
- Keep Neon connection strings, authentication secrets, and legacy local
  admin state out of commits.
- Record any content-model or storage limitation in the relevant documentation.
