# Portfolio Admin Dashboard

## Purpose

The admin dashboard provides a passcode-protected workspace for managing website
content and published articles. It uses the existing NextAuth credentials
session and the existing local JSON content store; it does not introduce a
database or replace article APIs.

## Main areas

### Website content

Website content is managed through the guided visual editor:

- View portfolio overview counts.
- Open the full content document.
- Reorder, show, hide, add, edit, duplicate, or remove supported content.
- Manage homepage section layout separately from individual field content.
- Treat Profile and Header & navigation as locked site-wide settings rather than
  reorderable homepage blocks.
- Create custom text sections alongside the built-in homepage templates.
- Save changes explicitly.
- Discard unsaved changes and restore the last successful save.
- Access the validated raw JSON editor under Advanced.

The save bar remains visible while editing. It indicates unsaved changes and
shows the time of the latest successful save.

### Articles

The articles workspace provides:

- Draft and published article counts.
- A title/slug search field.
- Status filters.
- Article editing and creation.
- Publish, draft, delete, and public-preview actions.

## Data behavior

Website edits update local React state and the raw JSON document first. Saving
sends a `PUT` request to `/api/admin/site-content`. The API validates the
document and writes `.local-data/portfolio.json` through the existing atomic
local content store.

Article operations continue to use the existing `/api/admin/articles` routes
and `.local-data/articles.json` storage.

## Authentication

Admin access uses the existing NextAuth credentials provider and session
cookie. The passcode login page does not change authentication behavior or
add a separate session system.

## Public visibility

Repeatable content and section layout use `visible` or visibility settings.
Hidden content remains in local data for reversible restoration. The public
site filters hidden items during rendering.
