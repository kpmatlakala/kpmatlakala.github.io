# Admin Editor Guide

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

## Content sections

Each content card opens in a full-screen editor with grouped section navigation.
Use the **Open content editor** button or **Edit** on a card.

Inside an editor:

- Text and number fields update the local document immediately.
- Repeatable cards support promote, demote, duplicate, hide, and delete.
- Hidden repeatable items remain stored and can be made visible again.
- Nested string lists can be reordered and edited.

## Saving

The dashboard does not silently discard changes. Unsaved edits:

- Mark the header as **Unsaved changes**.
- Enable **Discard** and **Save changes** in the sticky action bar.
- Trigger a browser unload warning.

After a successful save:

- The unsaved indicator clears.
- A success notification is shown.
- The save time is displayed.

## Article editing

Use search and status filters to find an article quickly. Editing an article
loads it into the article form. Published articles remain available from the
public work-and-writing subdomain.

## Quality checks

Before deploying admin or content changes, run:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Then verify the passcode login, desktop/mobile navigation, content save/discard
flow, section visibility and ordering, article search, and public rendering.
