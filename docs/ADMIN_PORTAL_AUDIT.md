# Portfolio V1 admin portal audit

Reviewed 26 December 2026 at [cbf2c7f](https://github.com/kpmatlakala/kpmatlakala.github.io/commit/cbf2c7f6c3de006be4695c896dff2d768d64abc3) on `v1/dev`.

**Start with the links visitors and editors already use.** The editor can
change CV and project labels, yet the homepage buttons do nothing. The admin
can also open production while checking a local edit. Both issues can be
fixed using the current schema.

This is a source review of the editor, request handlers, Prisma queries,
public pages and existing checks. Live database values, deployed URLs and
browser interactions were outside this review.

## What a save does

The [dashboard](../src/components/admin/AdminDashboard.tsx) has two workspaces.
**Website content** uses a guided editor and an advanced JSON view. Both edit
the same document. Save publishes immediately. Discard returns to the last
successful save in this session. **Articles** has its own editor, search,
status filters and publishing controls. Saving an article as a draft removes
it from public queries, including when the article was previously published.

| Action | Server path | Current behavior |
| --- | --- | --- |
| Load the dashboard | [Host routing](../src/pages/index.tsx) | Check the session before providing the complete portfolio and all articles. Public hosts receive filtered portfolio data. |
| Save website content | [GET and PUT site-content](../src/pages/api/admin/site-content.ts) | Validate the document and version. A stale save returns 409. A transaction start timeout returns 503. The editor retains the attempted changes on failure. |
| Store a revision | [savePortfolioData](../src/lib/content-store.ts) | Claim the version, compare with that version's snapshot, batch changed collections and append a revision in one transaction. Missing or invalid snapshots trigger a full batched write. |
| Manage articles | [GET and POST articles](../src/pages/api/admin/articles/index.ts) and [DELETE by ID](../src/pages/api/admin/articles/%5Bid%5D.ts) | An authenticated editor can create, update and delete. Slugs are unique. The public listing and detail page only return published articles. |

## Coverage of all 28 Prisma models

Each model in the [schema](../prisma/schema.prisma) appears in one row.
“Managed” means there is an editor path through validation and storage.
“Automatic” means the server maintains the records. “Partial” identifies
a missing control or output. “Schema only” means the portal has no dedicated
workflow for that data.

| Group | Models | Coverage and limits |
| --- | --- | --- |
| Site | `PortfolioSiteContent` | Automatic. One site, an update time and a version for conflict handling. No editor for separate sites. |
| Identity | `PortfolioProfile`, `ProfileStat`, `SocialLink` | Partial. Profile and links are editable. Public projection clears short bio, phone, location and stats even when filled in. Keep them private unless explicitly approved. |
| Skills | `SkillCategory`, `PortfolioSkill`, `SkillTool` | Managed. Categories, levels and ordered tools are editable. |
| Career | `EducationEntry`, `ExperienceEntry`, `ExperienceAchievement` | Managed. Education, jobs and ordered achievements are editable. |
| Projects | `PortfolioProject`, `ProjectTechnology` | Managed. Edit project details and technology lists. Homepage and Work & Writing placement are independent. |
| Offerings | `PortfolioService`, `ServiceFeature`, `Testimonial` | Managed. Edit services, features and testimonials. Homepage layout still controls whether the section appears. |
| Layout | `PortfolioSettings`, `PortfolioSection`, `NavigationItem` | Partial. Floating and Standard headers, links, copy, section order, visibility and custom text blocks work. Footer and site theme fields have no selector or renderer. Visitor theme choices stay in the browser. |
| Publishing | `PortfolioArticle` | Partial. Plain text, drafts, publishing and deletion work. No private preview, cover picker or stale-edit protection. |
| Taxonomy | `Tag`, `ArticleTag` | Schema only. No assignment, filtering by tag or public tag links. |
| Assets | `MediaAsset` | Partial. Image and resume sources are recorded on save. No file upload, asset browser, metadata editor or reuse picker. A URL alone does not restrict file access. |
| Professional records | `PortfolioCredential`, `PortfolioDocument` | Schema only. No editor, document selection or publication controls. These credentials describe professional qualifications. |
| Page metadata | `PortfolioPage` | Schema only. Existing page titles and descriptions use other data. No page metadata or share image editor. |
| History | `PortfolioRevision` | Automatic. Private snapshots support save comparisons. No history browser, comparison screen or restore action. |
| Website drafts | `PortfolioDraft` | Schema only. No website draft save or preview. Article drafts use article status independently. |
| Login | `AdminLoginRateLimit` | Automatic. Shared login throttling. NextAuth uses a shared passcode and JWT sessions. There is no individual account or role manager. |

## Findings and acceptance criteria

### 1. Repair public actions and environment links first

- [HeroSection](../src/components/portfolio/HeroSection.tsx#L147) renders
  two CV buttons and a [work button](../src/components/portfolio/HeroSection.tsx#L272)
  without destinations or click handlers. [FloatingHeader](../src/components/Header/FloatingHeader.tsx#L250)
  reads the configured resume link. The [default resume path](../src/lib/constants.ts#L528)
  omits the `/uploads/` directory used by the [committed file](../public/uploads/KP-Matlakala-Resume.pdf).
  A database override can differ from the default.
- [View public site](../src/components/admin/AdminDashboard.tsx#L497) and
  [View article](../src/components/admin/AdminDashboard.tsx#L941) hard-code
  production domains. Reuse [portal origins](../src/lib/portal-origins.ts)
  and resolve the writing host consistently with the public navigation.
- The [header menu](../src/components/Header/FloatingHeader.tsx#L208) shows
  a 3D icon with no action and points Settings at `/settings` without a
  matching page. Hide unavailable actions or clearly mark them unavailable.

**Done when** both hero layouts and both headers use the configured CV URL,
the default resolves to the committed file, and View my work reaches the
correct writing site. Check local and hosted destinations, a custom port,
keyboard activation, hidden controls and a saved resume override. From the
admin dashboard, opening a local published article must stay local. Drafts
must still have no public link. Review the saved resume value separately
because changing defaults does not override existing content.

### 2. Protect edits before expanding the workspace

The [unsaved-change warning](../src/components/admin/AdminDashboard.tsx#L133)
compares website JSON only. Selecting another article or starting a new one
can replace an unsaved article form. [Article updates](../src/lib/content-store.ts#L638)
upsert by ID without checking the previous version. Two editors can overwrite
one another, and a stale edit can recreate a deleted article.

**Done when** dirty article forms prompt before replacement or navigation.
A stale update or deletion reports a conflict, preserves the local draft
and cannot recreate a deleted record. Verify with two editing sessions and
a failed save. Keep slug conflicts distinct from edit conflicts.

### 3. Make the publishing choice explicit

The website save button publishes immediately. The advanced editor and
[validation](../src/lib/portfolio-validation.ts) only support the known
document fields. Adding arbitrary JSON keys cannot create credentials,
documents or a design draft. The [public projection](../src/lib/public-portfolio.ts)
also deliberately suppresses some profile fields.

**Done when** editors can tell what will be public before saving. Prioritize
a private draft preview, a version comparison and restore as a new revision.
Check permissions on the server. Anonymous page props and article routes
must exclude drafts, private documents, revision snapshots and hidden items.
Preserve existing content on a stale publish.

### 4. Add modules in dependency order

1. Build asset selection and document management before adding credentials,
   article covers and sharing images. Decide where uploads live and how to
   control access. Keep private documents out of the public uploads folder.
2. Add article tags and page metadata with explicit validation, editor
   controls and public rendering. Keep drafts out of public searches.
3. Add a footer catalogue and site theme controls alongside the existing
   header selector. Preserve visitor preference and define preview behavior
   before publishing visual changes.

## Evidence and verification boundary

The [guided editor](../src/components/admin/PortfolioContentEditor.tsx#L302)
defines the available sections. The [projection tests](../tests/public-portfolio.test.ts),
[database suite](../tests/database.test.ts), [header tests](../tests/header-templates.test.ts)
and [HTTP smoke flow](../tests/http-smoke.mjs) cover visibility, concurrent
portfolio writes, login, header persistence and article publication. They
do not establish that a human can follow the hero actions or safely switch
between unsaved articles. Those are the first proposed interaction checks.
