# Admin Editor Guide

This guide describes current behavior, not all planned CMS or visual-builder
capabilities. Admin saves are stored in the linked Neon database and are not
automatically synchronized to GitHub. See
[docs/PRODUCT_ROADMAP.md](PRODUCT_ROADMAP.md) for proposed future work.

## Open the editor

Visit `http://admin.localhost:3000/`. If you are signed out, continue at
`http://auth.localhost:3000/login` and enter the private admin passcode.
The browser returns to the admin dashboard after sign-in.

## Website section layout

The Website section layout panel controls the main portfolio homepage:

- Profile, Header & navigation, Projects & writing page, and Project placement
  are settings rather than homepage blocks. They remain locked in the layout
  list and expose an Edit action instead of visibility or reorder controls.
- The visible eye button shows or hides a section.
- The up and down buttons promote or demote a section.
- Remove keeps the section content available and removes it from the ordered
  page layout.
- Add section restores a removed section.
- Create custom section adds a new heading-and-text block alongside the built-in
  section templates. Custom blocks can be edited, reordered, hidden, and removed
  from the layout without deleting their saved content.

Supported top-level sections are Hero, About, Skills, Education, Projects,
Services, Experience, Testimonials, Contact, and Footer.

The built-in sections are a fixed catalogue in the application. You can choose
which supported sections appear and arrange them, but cannot select alternate
visual templates for them.

## Content sections

Each content card opens in a full-screen editor with grouped section navigation.
Use the **Open content editor** button or **Edit** on a card.

Inside an editor:

- Text and number fields update the local document immediately.
- Repeatable cards support promote, demote, duplicate, hide, and delete.
- Hidden repeatable items remain stored and can be made visible again.
- Nested string lists can be reordered and edited.

The **Header & navigation** editor changes the logo text, links, and menu
labels. Choose **Floating** to keep the header visible while scrolling or
**Standard** to let it scroll away. Both share the same content and styling.
Save changes to apply the selection to the public homepage. Floating is the
default for existing content. The **Footer** editor changes its message and
copyright text. Footer template selection is not yet available.

The site theme toggle is a visitor preference (light, dark, or system) saved in
that browser's local storage; it is not a site-wide design setting managed by
this editor. There is no separate visual preview/draft mode for design
changes.

## Saving

The dashboard does not silently discard changes. Unsaved edits:

- Mark the header as **Unsaved changes**.
- Enable **Discard** and **Save changes** in the sticky action bar.
- Trigger a browser unload warning.

After a successful save:

- The unsaved indicator clears.
- A success notification is shown.
- The save time is displayed.
- The portfolio record in the linked Neon branch is updated. This does not
  update committed defaults or automatically reach GitHub.

If another session saved first, the editor reports a conflict and keeps your
unsaved edits. Copy any changes you need, reload the latest content, and
reconcile them before saving again.

## Article editing

Use search and status filters to find an article quickly. Editing an article
loads it into the article form. You can create, edit, save as a draft, publish,
or delete an article. Published articles are returned by the public
Work & Writing listing and can be opened from the admin's public view link.
Drafts are excluded from public listing and article routes and have no preview
link or draft preview mode. Article bodies are plain text rendered as
paragraphs.

Article data is saved in the `portfolio_articles` table, separate from
committed portfolio defaults. A database article save is not automatically
synchronized to GitHub.

## Current editing limitations

- Website saves take effect immediately. Discard only restores the last
  saved document in the current editor session.
- Save article edits before opening another article, starting a new article
  or leaving the page. The website change warning does not cover article text.
- The dashboard's public links currently open the production domains. When
  working locally, check `http://localhost:3000/` and
  `http://blogs.localhost:3000/` directly.
- The public page omits profile statistics, phone, location and short bio.
  Changing a hero button label does not configure its destination.

See the [V1 audit](ADMIN_PORTAL_AUDIT.md) for affected controls and next steps.

## Quality checks

Before deploying admin or content changes, run:

```bash
npx tsc --noEmit
npm run lint
npm test
npm run build
```

Then verify the passcode login, desktop/mobile navigation, content save/discard
flow, section visibility and ordering, article search, and public rendering.
