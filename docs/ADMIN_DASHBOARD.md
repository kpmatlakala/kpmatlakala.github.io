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

- Expand Website content in the main sidebar to select a section.
- Edit one section at a time in the main workspace.
- Reorder, show, hide, add, edit, duplicate, or remove supported content.
- Manage homepage section layout separately from individual field content.
- Edit profile, header/navigation copy and links, page copy, and footer copy.
- Select the Floating or Standard homepage header under Header & navigation.
  Floating uses detached header elements; Standard is a solid, full-width fixed
  header with centered links and a compact scrolled state.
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
sends a `PUT` request with the document and its version to
`/api/admin/site-content`. The API validates the document and updates
`portfolio_site_content` only if the version still matches.

Article operations continue to use the existing `/api/admin/articles` routes
and store records in `portfolio_articles` through Prisma. Neon enforces unique
slugs across concurrent app instances.

## Not currently implemented

- Reusable footer template catalogue or footer template selector.
- Admin-managed saved site theme configuration. The visitor theme toggle stores
  light/dark/system preference in that browser's `localStorage`.
- A visual design preview or separate draft configuration.
- Preview for unpublished/draft articles.
- Automatic synchronization of local edits to GitHub.

The header template selection shares the existing copy and navigation fields.
When Hero and About are adjacent and visible in homepage section order, About
scrolls over a receding Hero. Visitors control parallax and reduced motion in
Settings from the public quick-access menu. Both local options default on.
The transition does not run when either section is hidden or reordered.
Footer copy is editable without a footer template selector. Section
visibility is presentational only and does not protect data included in public
page props.

## Planned product direction

The CMS and visual site builder are intended to grow in phases. Header template
selection is implemented using the existing portfolio settings document. Footer
template selection is the next proposed task. See [docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md)
for the phased plan and decisions still needing maintainer input.

## Authentication

For local development, open `http://admin.localhost:3000/`. Sign-in takes
place at `http://auth.localhost:3000/login`, after which the browser returns to
the admin dashboard. See [the routing guide](ARCHITECTURE.md#canonical-local-admin-routes)
for the legacy route and production configuration.

The sign-in form submits to the admin host, which verifies the passcode and
issues a NextAuth session cookie. Attempts are throttled using shared database
counters. See [the database guide](../database/README.md) for limits and
trusted-proxy configuration.

## Public visibility

Repeatable content and section layout use `visible` or visibility settings.
Hidden content remains in the database for reversible restoration. The public
site filters hidden items during rendering, but hidden content is not private.
Public page props exclude hidden records and unknown fields. Authenticated
admins receive the full content document. Committed defaults are public in
Git and the client bundle. Never commit private information.


## Local motion settings

Parallax and reduced-motion controls have moved out of the admin dashboard.
Open the public site's quick-access menu and select the **Settings** tab inside the drawer. Changes apply immediately and are saved only in that browser's
`localStorage`, independently of website content and other visitors.
No admin save or database write is involved. The obsolete Appearance tab has
been removed. Existing stored site-copy effects fields are retained for data
compatibility and no longer drive public motion. See [Architecture](ARCHITECTURE.md).

## Website content navigation

Website content is a collapsible sidebar disclosure. Its submenu contains
Page layout and all 15 content editors, with counts for repeatable content.
Descriptions appear in the selected editor rather than repeated cards.
Page layout retains section ordering, visibility, removal, and add controls;
site-wide settings are accessed from the sidebar. The card grid, Open content
editor button, and modal section navigation have been removed.

Collapsing the submenu keeps the current editor open. Switching sections or
workspace tabs preserves unsaved values in dashboard state. Save and Discard
still apply to the whole website content document. Local motion preferences
are separate from content saves.
On smaller screens, the disclosure expands into a scrollable section list
below the two workspace tabs.

On mobile and tablet, selecting a section closes the submenu to leave room
for the editor. Expand Website content again to choose another section.


## Compact workspace

The admin uses the available window width without a centered maximum-width
container. The desktop sidebar is 228px wide; the header and save bar use
compact spacing. Editors use flat surfaces with 12?16px padding, tighter field
gaps, and a save bar at the bottom edge. Changes are scoped to admin components.
