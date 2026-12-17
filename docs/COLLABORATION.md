# Collaboration workflow

## Roles and source of truth

The human maintainer owns product decisions, content approval, credentials,
release authorization, and final review. GitHub Copilot and Codex are coding
agents: they inspect the repository, make scoped changes, run checks, and
prepare handovers. The repository is authoritative for code; only approved,
committed content is authoritative for the public portfolio.

## Branches and pull requests

- `dev` is the active integration branch.
- `next-portfolio` is the release candidate.
- `main` is the stable release.
- Each task uses its own `feature/*` or `fix/*` branch, based on the latest
  fetched `dev`.
- Propose task branches to `dev` through a pull request. Include scope,
  verification, relevant screenshots, risks, and follow-up work using the
  repository pull request template.
- Promote `dev` to `next-portfolio`, and then `next-portfolio` to `main`, only
  through deliberate, reviewed Git operations authorized by the maintainer.

Before creating or switching branches, inspect the current Git status and
remote state. Preserve existing tracked, untracked, and ignored work. If the
task conflicts with existing changes, pause and ask rather than overwriting,
stashing, resetting, or cleaning them.

## Parallel and overlapping work

Use separate task branches and pull requests. Before editing shared files,
check for open work or coordinate with the maintainer and other agent. Keep
changes narrowly scoped; do not combine unrelated work to avoid a conflict.
When branches overlap, communicate the files and intent, then resolve the
overlap explicitly on the task branch and rerun affected checks. Do not
silently discard another contributor's work.

## Reviews, handovers, and verification

Address review feedback on the relevant task branch, explain any feedback that
cannot be applied, and rerun checks affected by revisions. A handover must
identify the branch, changed files, design or behavior decisions, checks
actually run and their outcomes, known limitations, and remaining questions.
Distinguish pre-existing failures from regressions; never imply that unrun
checks passed.

## Synchronization and release safety

Branches do not synchronize automatically. Fetching, merging, rebasing,
cherry-picking, or promoting changes requires deliberate Git operations and
review. Agents must not force-push, merge a pull request, promote a release
branch, or deploy unless the maintainer explicitly authorizes the specific
operation. Prepare changes for review into `dev`; do not push unless
authorized.
