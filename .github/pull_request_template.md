## Branches

<!-- Confirm the GitHub base. V1 task → v1/dev, v1/dev → dev, dev → next-portfolio.
     A release to main requires separate maintainer approval. -->
Source and target branches:

## Summary

<!-- What changed and why? -->

## Scope

- [ ] Focused on the stated task
- [ ] No unrelated dependency, architecture, or content changes

## Verification

- [ ] `npm ci` (if dependencies or lockfile changed, or as otherwise required)
- [ ] `npx tsc --noEmit`
- [ ] `npm run lint`
- [ ] `npm run build`
- [ ] `npm test`
- [ ] Relevant manual checks (describe below)

<!-- For a promotion, link the reviewed PRs and check the destination environment.
     Distinguish CI on disposable Postgres from any checks against a hosted database. -->
Results and commands run:

## Screenshots

<!-- Include before/after screenshots for relevant UI changes; otherwise write N/A. -->

## Risks and limitations

<!-- Note behavior, security, deployment, or data considerations. -->

## Follow-up work

<!-- List remaining work, or write None. -->
