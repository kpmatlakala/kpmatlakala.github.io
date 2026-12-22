# Portfolio CMS and visual site builder roadmap

## Product direction

The goal is a self-managed professional portfolio CMS and visual site builder
for Kabelo Peter Matlakala. The admin portal should eventually allow the
maintainer to manage the full portfolio without editing application source.

The roadmap distinguishes current implementation from proposed work. A roadmap
item is not a shipped capability. Editable portfolio content and articles are
stored in Neon Postgres through Prisma. Google Drive remains manually
controlled by the maintainer.

## Current capability snapshot

Implemented today:

- Edit supported profile, portfolio, project, services, testimonials, contact,
  page-copy, and navigation values in the admin editor.
- Reorder, show/hide, add/remove supported homepage sections, and create
  custom heading-and-text sections.
- Save portfolio overrides and articles to the linked Neon Postgres branch
  through Prisma.
- Create, edit, search/filter, save as draft, publish, and delete articles.
- Render published articles on the public Work & Writing experience.
- Toggle visitor light/dark/system preference in browser `localStorage`.

Not implemented today:

- Reusable header or footer template catalogues and selectors.
- Site-wide, admin-managed visual theme selection and saved design settings.
- A visual preview/draft configuration flow.
- Draft article previews.
- Automatic synchronization of local edits to GitHub or another checkout.
- Automatic import of legacy `.local-data/` JSON files into Neon.

For code-level detail and limitations, see
[docs/ARCHITECTURE.md](ARCHITECTURE.md),
[docs/ADMIN_DASHBOARD.md](ADMIN_DASHBOARD.md), and
[docs/ADMIN_EDITOR_GUIDE.md](ADMIN_EDITOR_GUIDE.md).

## Proposed phases

### Phase 1 — Product context and architecture

**Status: Documentation phase completed.**

Record the product vision, actual capabilities, limitations, and decisions
that need maintainer input. Do not treat this documentation milestone as
implementation of the remaining roadmap.

### Phase 2 — Header template catalogue and selector

**Status: Proposed; recommended first implementation task.**

Create a small, deliberately scoped catalogue of reusable header layouts and
an admin selector. Persist the selected template identifier in the existing
portfolio settings document through the authenticated site-content API and
Prisma-backed Neon store. The public homepage should render the
selected supported template and retain current navigation/branding settings
where compatible. Missing or unknown selections should have a defined,
validated default rather than breaking rendering.

Keep the first implementation focused on header template selection and
persistence through the existing database-backed content API. Do not include
footer templates, Drive integration, or an assumed full visual editor in that
task. The proposal requires a separate implementation task with tests for
default selection,
persisted selection, and invalid/legacy settings.

### Phase 3 — Footer template selector

**Status: Proposed.**

Design and add a reusable footer catalogue and admin selector after reviewing
the header template model. Define which footer copy, profile links, and
visibility options are template-independent and how the selection is validated
and persisted through the existing database-backed content API.

### Phase 4 — Visual previews and design configuration

**Status: Proposed.**

Define a safe preview workflow for supported header/footer templates, section
arrangement, and supported visual themes. Clarify whether previews are
admin-only draft state or saved public configuration, how changes are applied
or discarded, and how responsive/accessibility behavior is reviewed. Do not
assume visitor theme preference in browser storage is equivalent to site-wide
theme configuration.

### Phase 5 — Blog editor improvements

**Status: Proposed.**

Improve the writing experience based on maintainer priorities. Candidate work
includes draft preview, richer authoring tools, and clearer editorial
transitions. Decide the preview access boundary before exposing drafts; today
only published articles have a public view link and public route.

### Phase 6 — Importing existing local content

**Status: Deferred; database storage is already implemented.**

The application currently stores editable content in Neon through Prisma.
Existing `.local-data/portfolio.json` or `.local-data/articles.json` files are
not imported automatically. Before importing any such files, review and approve
their content, map portfolio settings and custom sections, preserve article
fields and draft/published states, and use a deliberate migration procedure.
See [database/README.md](../database/README.md) for the current schema and
migration rules.

## Decisions requiring maintainer input

Resolve these with the maintainer before the corresponding implementation:

- Which header layouts belong in the first catalogue, and what visual
  references or design constraints should each follow?
- Should template selection preserve the current navigation and branding
  fields unchanged, and what should happen when a field is unsupported by a
  chosen layout?
- Which footer layouts and independently configurable fields are desired?
- Which theme options are supported site design settings versus visitor-local
  preferences?
- Should design previews be unsaved admin-only previews, or should saved
  configuration take effect immediately for public visitors?
- What access model should draft previews use?
- How should admin-edited Neon content be backed up or promoted into reviewed,
  committed portfolio defaults?
- Should legacy `.local-data/` files be imported, and which content has been
  reviewed and approved for that migration?

## First implementation task proposal

Create a separate task for **header template selection with Neon persistence**.
The task should inspect the current admin content editor, portfolio validation,
`settings.siteCopy.header`, the `FloatingHeader` rendering path, and the
Prisma-backed content store. It should define a minimal template catalogue and
a default, add an authenticated admin selector, validate/persist the selected
identifier in the existing Neon portfolio document, and render the chosen
template without changing current content or unrelated theme/storage behavior.
Include focused tests for default, saved, and invalid/legacy selection
behavior. Keep the work on its own task branch and do not add footer selection,
database schema changes, Drive integration, or deployment changes.
