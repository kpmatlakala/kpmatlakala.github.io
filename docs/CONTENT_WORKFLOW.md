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

The admin editor saves overrides to the `portfolio_site_content` table in the
linked Neon branch. The content store merges the saved document with committed
defaults when no row exists. Admin edits do not update `src/lib/constants.ts`
or GitHub and are not a substitute for review or Git approval. Copy only
explicitly approved content into the committed source through a reviewed
change when that is the approved publishing path.

## Articles and public visibility

The admin editor saves articles in the `portfolio_articles` table in the
linked Neon branch. A fresh database starts with no articles; there is no
committed article-default file or automatic import from legacy
`.local-data/articles.json`. Do not commit or automatically upload local JSON
as a shortcut. Review any content and get approval before a deliberate
migration.

Published articles are returned by the public listing and slug lookup; drafts
are filtered out. Portfolio content is serialized into server page props, so
hidden UI sections or items may still be publicly inspectable if their data is
included in those props. Visibility controls presentation, not confidentiality.
Never put private or unapproved information in public page data.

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

There is currently one public homepage header implementation and one footer
implementation; the admin editor does not select reusable header or footer
templates. The visitor theme toggle stores that visitor's light/dark/system
preference in browser `localStorage`, not as a site-wide admin setting. There
is no saved visual preview/draft configuration. See
[docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md) for proposed separate work.

## Database migrations

Schema changes must use reviewed Prisma migrations. Use
`DATABASE_URL_UNPOOLED` with a direct (non-pooled) Neon hostname for migration
commands, and work on a development branch before production. Existing
`.local-data/portfolio.json` and `.local-data/articles.json` are not imported
automatically; review and approve content before a deliberate data migration.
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
