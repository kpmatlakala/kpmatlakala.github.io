# Content workflow

## Approval and source of truth

Google Drive is separately controlled by the maintainer. There is no Drive
integration or automatic synchronization in this repository. The maintainer
manually supplies or explicitly approves every item of content before it is
added to Git or made public.

Keep private Drive documents, credentials, historical CVs, and other private
personal information out of Git and public documentation. Do not commit
`.local-data/`; it is runtime/local state and is excluded by `.gitignore`.

## Portfolio content

Committed portfolio defaults live in `src/lib/constants.ts` as
`PORTFOLIO_DATA`. To publish an approved change:

1. Obtain the maintainer's supplied or explicit approval for the exact public
   wording and any facts, metrics, dates, links, or images.
2. Update the committed default content and, when needed, the related types,
   validation schema, UI, and documentation in a focused task branch.
3. Run TypeScript, lint, build, and any relevant manual rendering checks.
4. Submit the change to `dev` for review; do not deploy it yourself.

The admin editor saves overrides to `.local-data/portfolio.json`. The content
store uses that file locally when present and falls back to committed defaults
when it is absent. Local edits do not update `src/lib/constants.ts`, are not
shared with another checkout, and are not a substitute for review or Git
approval. Copy only explicitly approved content into the committed source
through a reviewed change.

## Articles and public visibility

The admin editor saves articles to `.local-data/articles.json`. When that file
is absent, the article store starts empty; there is currently no committed
article-default file or automatic import from local admin data. Do not commit
the local JSON file as a shortcut. If an article must be maintained as
versioned repository content, agree with the maintainer on a focused,
reviewable implementation that introduces an appropriate committed source.

Published articles are returned by the public listing and slug lookup; drafts
are filtered out. Portfolio content is serialized into server page props, so
hidden UI sections or items may still be publicly inspectable if their data is
included in those props. Visibility controls presentation, not confidentiality.
Never put private or unapproved information in public page data.

## Content review checklist

- Confirm approval for public claims and supplied assets.
- Check that no private source document, credential, or historical CV is
  included.
- Check rendered public pages and page data implications; do not rely on a
  hidden control to protect information.
- Keep local admin state in `.local-data/` and out of commits.
- Record any content-model or storage limitation in the relevant documentation.
