# Collaboration workflow

## Roles and source of truth

The human maintainer owns product decisions, content approval, credentials,
release authorization, and final review. GitHub Copilot and Codex are coding
agents: they inspect the repository, make scoped changes, run checks, and
prepare handovers. The repository is authoritative for code; only approved,
committed content is authoritative for the public portfolio.

## Branches and pull requests

| Source | Pull request target | Purpose |
| --- | --- | --- |
| Short-lived `feature/*` or `fix/*` | `v1/dev` | Develop and review V1 changes. |
| `v1/dev` | `dev` | Integrate a reviewed set of changes for staging. |
| `dev` | `next-portfolio` | Prepare the release candidate. |

The stable branch `main` is outside the routine V1 cycle. Release to it only
with separate maintainer authorization. Use the existing checkout for each
task. For example, after confirming the working tree is ready, start a new
task from the remote V1 tip with an unused branch name.

```bash
git status -sb
git fetch origin
git switch --no-track -c fix/portfolio-links origin/v1/dev
```

Select the PR base explicitly. Use the [PR template](../.github/pull_request_template.md)
to report scope, checks, screenshots for UI changes, risks and follow-up work.
For promotions, compare the proposed source with the target and confirm the
expected commits and file changes. A merge commit can give two branches
different tips even when their files match.

### Continuous integration

[Verify](../.github/workflows/ci.yml) runs on PRs targeting any of the three
branches above and on pushes to those branches. A task branch gets its check
through its PR. A merge also checks the resulting target branch. Review the
result for the intended commit before promotion.

CI installs the locked dependencies, checks types and lint, applies Prisma
migrations to a disposable PostgreSQL service, runs the tests, builds the
application and exercises authenticated HTTP flows. Git branches do not
select a Neon database. Check the target environment separately before a
database change. This workflow does not deploy or promote anything.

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
operation. Prepare V1 task changes for review into `v1/dev`. Push only
when authorized.
