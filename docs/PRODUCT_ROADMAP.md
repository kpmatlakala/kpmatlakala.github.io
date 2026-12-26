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
- Select Floating or Standard homepage headers and save the selection in the
  portfolio document.

The CMS schema also provides private snapshots, draft storage, media
metadata, documents, credentials, page metadata, article tags and covers,
and optional footer and theme fields. These are storage capabilities. New
editor controls and public rendering require explicit UI and API work.
See [the database guide](../database/README.md).

Not implemented today:

- Reusable footer template catalogue and selector.
- Site-wide, admin-managed visual theme selection and saved design settings.
- A visual preview/draft configuration flow.
- Draft article previews.
- Automatic synchronization of local edits to GitHub or another checkout.
- Automatic synchronization or import of local JSON into Neon. A guarded
  one-time portfolio import command exists, but articles and automatic sync
  remain unsupported.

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

**Status: Implemented.**

Floating preserves the existing fixed header. Standard uses the same branding,
navigation and menu in normal page flow. The selection is saved through the
existing portfolio settings API. Missing or unknown stored selections default
to Floating. Unsupported submitted selections are rejected.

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

**Status: Portfolio import utility implemented; live import remains an
operator action after target verification.**

The application stores editable content in PostgreSQL through Prisma. The
guarded `portfolio:import` command validates `.local-data/portfolio.json` and
refuses to overwrite an existing portfolio record; it does not import article
JSON. Verify the database branch and review the source before running it. See
[database/README.md](../database/README.md) for the current schema and
migration rules.

## Decisions requiring maintainer input

Resolve these with the maintainer before the corresponding implementation:

- The initial Standard and Floating layouts share the current design and
  navigation. Confirm any layout-specific accessibility and mobile details
  during implementation.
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

## Recommended V1 implementation order

The [admin portal audit](ADMIN_PORTAL_AUDIT.md) covers all 28 models and
gives acceptance criteria. Use the phases above as a feature inventory.
For the next task, repair the public CV and work links in both hero layouts,
then make the admin's public links follow the current environment. Preserve
saved overrides and visibility controls. This task needs no schema change.

Follow with article edit protection, private preview and revision recovery,
then media and document selection. Build on those controls for credentials,
article covers, tags and page metadata. Agree on footer designs and the
relationship between site themes and visitor preferences before implementing
the remaining visual builder phases.
