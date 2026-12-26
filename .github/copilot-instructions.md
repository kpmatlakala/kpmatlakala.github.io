# Copilot guidance

Follow the shared repository instructions in [`AGENTS.md`](../AGENTS.md).
Before editing, inspect the relevant code and Git status, then consult
[`docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md),
[`docs/COLLABORATION.md`](../docs/COLLABORATION.md), and
[`docs/CONTENT_WORKFLOW.md`](../docs/CONTENT_WORKFLOW.md) when relevant.

Base V1 task branches on the latest fetched `origin/v1/dev` in the existing
checkout. Open task PRs against `v1/dev`. The maintainer promotes reviewed
work to `dev` for integration, then to `next-portfolio` for release review.
Consult [the V1 admin audit](../docs/ADMIN_PORTAL_AUDIT.md) for CMS work.

Use the existing patterns and keep changes focused. Do not assume hidden content
is private, and do not commit secrets, private Drive documents, historical CVs,
or `.local-data/`. Do not force-push, merge, promote, or deploy without the
maintainer's explicit authorization.

Use Prisma migrations for database changes and read [the database guide](../database/README.md).
Verify the target before any migration or test write. Public page props must
exclude hidden editor content.

Run and report the applicable checks accurately. In handovers, summarize the
branch, changed files, verification results, and remaining risks or work as
described in `AGENTS.md`.
