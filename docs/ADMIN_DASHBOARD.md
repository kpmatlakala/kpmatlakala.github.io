# Portfolio Admin Dashboard

## Purpose

The admin dashboard is an early self-management workspace for portfolio
content and articles. The product vision is to eventually manage the complete
portfolio without editing source code; the current dashboard does not yet
provide every capability in that vision. It uses the existing NextAuth
credentials session and stores content in the linked Neon Postgres branch
through Prisma. Database storage does not automatically synchronize changes
to GitHub or committed default content.

## Implemented functionality

### Website content

Website content is managed through the guided editor:

- View portfolio overview counts.
- Open the full content document.
- Reorder, show, hide, add, edit, duplicate, or remove supported content.
- Manage homepage section layout separately from individual field content.
- Edit profile, header/navigation copy and links, page copy, and footer copy.
  Profile, Header & navigation, Projects & writing page, and Project placement
  are site-wide settings rather than reorderable homepage blocks.
- Create custom text sections alongside the built-in homepage templates.
- Save changes explicitly.
- Discard unsaved changes and restore the last successful save.
- Access the validated raw JSON editor under Advanced.

The save bar indicates unsaved changes and shows the time of the latest
successful save. A successful save updates the portfolio record in Neon; it
does not update GitHub or the committed default content.

### Articles

The articles workspace provides:

- Draft and published article counts.
- A title/slug search field.
- Status filters.
- Article creation and editing of title, slug, summary, plain-text body, and
  status.
- Save-draft and publish actions, plus delete.
- A public view link for published articles only.

## Data behavior

Website edits update local React state and the raw JSON document first. Saving
sends a `PUT` request to `/api/admin/site-content`. The API validates the
document and uses Prisma to upsert it into the `portfolio_site_content` table.

Article operations continue to use the existing `/api/admin/articles` routes
and store records in `portfolio_articles` through Prisma. Neon enforces unique
slugs across concurrent app instances.

## Not currently implemented

- Reusable header template catalogue or header template selector.
- Reusable footer template catalogue or footer template selector.
- Admin-managed saved site theme configuration. The visitor theme toggle stores
  light/dark/system preference in that browser's `localStorage`.
- A visual design preview or separate draft configuration.
- Preview for unpublished/draft articles.
- Automatic synchronization of local edits to GitHub.

The header and footer copy fields configure text/navigation data consumed by
the existing page components; that is not template selection. Section
visibility is presentational only and does not protect data included in public
page props.

## Planned product direction

The CMS and visual site builder are intended to grow in phases. Header template
selection with Neon persistence is the next proposed implementation task, not
part of the current dashboard. See [docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md)
for the phased plan and decisions still needing maintainer input.

## Authentication

Admin access uses the existing NextAuth credentials provider and session
cookie. The passcode login page does not change authentication behavior or
add a separate session system.

## Public visibility

Repeatable content and section layout use `visible` or visibility settings.
Hidden content remains in the database for reversible restoration. The public
site filters hidden items during rendering, but hidden content is not private.
The full portfolio content is supplied in server page props. Never store
private information in the portfolio document.
