# Staging and production

| Branch | Purpose | Deployment |
| --- | --- | --- |
| Feature or fix branch | Review one change in a PR targeting `develop` | Vercel Preview |
| `develop` | Integrate changes and test them together | [Staging](https://staging.donkeylee.com), a protected Preview |
| `automation/release` | Bot-managed release snapshot with version and changelog | PR into `master` |
| `master` | Approved production releases | [Production](https://www.donkeylee.com), via GitHub Actions |

## Everyday workflow

1. Branch from the latest `develop`. Open a PR to `develop`. Review its Preview and wait for **Verify**.
2. Squash merge with a descriptive Conventional Commit subject. Git integration updates Staging. In parallel, the [workflow](../.github/workflows/portfolio.yml) runs lint, type checks, Vitest, release tests, the Next.js build and Chromium tests.
3. After checks pass, Actions reads the protected domain through the Vercel API. It waits for a ready Preview on this project with the exact `develop` SHA. Each verified update replaces the bot branch and refreshes one release PR. Never commit to that branch yourself.
4. Test the combined changes on Staging. Wait for the latest **Staging and release PR** job, compare the PR’s source SHA with `develop`, and review the latest diff. Leave the PR open to accumulate more changes.
5. **Merge the release PR to publish.** Actions checks the merged PR, builds production with the production environment, and uploads that build with `--prebuilt`. It verifies the public domain’s `/deployment.txt` against the merged SHA before tagging the commit and publishing GitHub release notes.

Vercel may update the staging site before GitHub checks finish. Failed checks leave the last release PR in place. Do not merge an older candidate while a newer Staging build is pending or failing.

## Versions and history

The first release is **v2.0.0**. Later releases use the highest impact change on the first-parent history of `develop` since the last shipped source.

| Squash subject | Example after 2.0.0 |
| --- | --- |
| `feat!: replace the project URLs` or a `BREAKING CHANGE:` footer | 3.0.0 |
| `feat(pond): add a turtle` | 2.1.0 |
| `fix: adjust the mobile layout`, docs or other changes | 2.0.1 |

The [planner](../scripts/release/plan.mjs) takes the last published version and `releaseSource` from `master`. It creates a single commit based on that branch using the staged file tree, changing only `package.json` and `CHANGELOG.md`. CI reproduces both files and checks the rest against the source. This keeps the diff clean even when previous releases were squashed. Version metadata stays on the production line. Do not merge `master` back into `develop` or rewrite `develop` history.

## One-time setup and migration

- Keep GitHub’s default branch at `develop` and Vercel’s production branch at `master`. In Vercel, `staging.donkeylee.com` is assigned to Preview branch `develop` under Domains. This [branch-domain setup](https://vercel.com/docs/deployments/environments#preview-branch-for-staging) needs no paid custom environment. Keep Standard Protection enabled. Use Preview variables scoped to `develop` for test settings, Production variables for the live site and `.env.local` for local overrides.
- Keep Vercel Git Previews enabled. [vercel.json](../vercel.json) disables Git production builds on `master`. Keep the dashboard’s production ignore rule during migration. Actions is the sole production deployer.
- Confirm Actions secrets `VERCEL_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_ORG_ID` and `PERSONAL_ACCESS_TOKEN`. The Vercel token needs project deployment read and deploy access. The repository-scoped bot token needs Contents and Pull requests write access, plus Workflows write when pushing workflow changes. It must be able to trigger CI on the release PR. Never give these credentials to PR checks.
- Require PRs and the **Verify** check on both long-lived branches once the check is available. Block force pushes and deletion. Restrict the GitHub `production` environment to `master`. Allow the bot to update only its snapshot branch by force. Prevent stale approvals from carrying over after updates.
- Review and close [old release PR #26](https://github.com/Donkey0322/portfolio/pull/26) without merging. Avoid old manual deploy workflows on legacy branches. Until the migration lands on both branches, their existing workflows still apply.

### First rollout from release/1.6

The old production squash was `8a52cda`, with `4529926` on `develop`. The planner checks these baselines. If production has moved independently, review the changes before migrating.

1. Save these edits locally on `release/1.6`. Create a fresh feature branch from that local tip, push it and target **develop**. It already contains the previous develop tip. Do not open a PR directly from the legacy branch to `master`.
2. Review the Preview and squash merge as `feat: launch the illustrated pond portfolio`. This activates staging automation. Confirm the new domain serves the staged revision and the generated **Release v2.0.0** PR is green.
3. Merge that release PR only when ready to update production. Check both the homepage and [résumé](https://www.donkeylee.com/resume), then confirm the tag and GitHub Release.

## Recovery

- **Verify failed** — run `pnpm verify` and inspect Playwright artifacts in [Actions](https://github.com/Donkey0322/portfolio/actions).
- **Staging did not update** — check the Vercel deployment, login protection, branch mapping and Preview variables. Retry the latest `develop` run once the expected commit is ready. The existing PR may still describe the previous commit.
- **Release PR failed to update** — check bot token expiry and workflow permissions. Re-run the latest `develop` workflow. A newer production commit requires a fresh candidate.
- **Deploy failed** — check the merge and Vercel logs. Re-run failed jobs only on the latest approved `master` run. Direct pushes and unrelated PRs fail the deployment gate.
- **Release failed after deployment** — compare the production marker with the Actions SHA. Check domain assignment and tag permissions. Re-run only the failed job. An existing tag pointing elsewhere is rejected.
- **Live regression** — pause merges, use Vercel’s [Instant Rollback](https://vercel.com/docs/instant-rollback), and ship a fix through `develop` and a new release PR. Promote the verified fix to resume automatic domain assignment. Confirm the production marker and retry the release job. Preserve published tags.
