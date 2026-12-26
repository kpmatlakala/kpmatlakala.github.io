# Project context

## Purpose and positioning

This repository is the code and approved-content source for Kabelo Peter
Matlakala's professional portfolio. The product vision is a self-managed
professional portfolio CMS and visual site builder that will eventually let
the maintainer manage the complete portfolio without editing application
source code.

The current application is an early content-management experience, not yet a
complete CMS or visual site builder. Its implemented content editor and
limitations are described in [docs/ADMIN_DASHBOARD.md](ADMIN_DASHBOARD.md)
and [docs/ARCHITECTURE.md](ARCHITECTURE.md). Proposed work is tracked in
[docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md); roadmap items are not current
capabilities.

The existing committed profile positions Kabelo around software engineering,
full-stack development, technical project coordination, and Agile practice.
Portfolio sections also present education, experience, projects, skills,
services, and professional writing.

The maintainer's project brief identifies Kabelo Peter Matlakala as the founder
of Ebullient Theory and Assistant Director at The Data Science Academy. It also
identifies relevant work in software development, ICT/4IR training, Agile
coordination, facilitation, and QCTO accreditation application guidance.

## Evidence and confirmation

- **Present in the repository:** `src/lib/constants.ts` currently describes
  technical project coordination and full-stack development and includes
  experience associated with The Data Science Academy, Agile delivery, 4IR
  digital skills initiatives, and MICT SETA/QCTO standards.
- **Supplied in the maintainer's brief, not independently verified here:**
  founder of Ebullient Theory; Assistant Director at The Data Science Academy;
  and the specific scope of ICT/4IR training, facilitation, and QCTO
  accreditation application guidance.
- **Confirm before publishing or changing public claims:** titles, employer
  relationships, dates, achievements, qualifications, metrics, and wording
  that could be read as a formal accreditation or endorsement. The current
  source code is evidence of what the site says, not independent verification
  that every claim is current or approved.

Ask the maintainer when a requested public claim is ambiguous. Do not invent
credentials, organizational relationships, outcomes, or endorsements.

## Product scope

The intended product includes:

- A portfolio CMS for profile and professional positioning, experience,
  education, skills, services, projects, testimonials, contact details, and
  section ordering, visibility, and custom sections.
- A blog CMS for creating, editing, searching, managing drafts and published
  articles, previews, and public Work & Writing pages.
- A visual site builder for reusable header and footer templates, navigation
  and branding, supported page sections, supported visual themes, previews,
  and saving configurations through the admin portal.
- Neon Postgres storage through Prisma for editable portfolio content and
  articles. Existing local JSON files are not imported automatically; review
  content before any deliberate migration.

The current editor supports portfolio content, section layout, custom text
sections, article management and Floating or Standard headers. Footer template
selection, design previews, site theme configuration and draft article previews
are proposed. See the [V1 admin audit](ADMIN_PORTAL_AUDIT.md) for the current
coverage of the database and the recommended implementation order.

## Privacy

Keep private personal information and non-public documents out of public
documentation and Git. Do not copy contact details, credentials, private Google
Drive documents, historical CVs, or other sensitive material into issues,
commits, examples, or generated documentation. Google Drive remains separately
controlled by the maintainer; only content explicitly supplied or approved for
the repository may be used.
