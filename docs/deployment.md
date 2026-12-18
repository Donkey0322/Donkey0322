# Staging and production

| Branch | Purpose | Deployment |
| --- | --- | --- |
| Feature or fix branch | Review one change in a PR targeting `develop` | Vercel Preview |
| `develop` | Integrate changes and test them together | [Staging](https://staging.donkeylee.com), a protected Preview |
| `automation/release` | Bot-managed release snapshot with version and changelog | PR into `master` |
| `master` | Approved production releases | [Production](https://www.donkeylee.com), via Vercel Git integration |

## Everyday workflow

1. Branch from the latest `develop`. Open a PR to `develop`. Review its Preview and wait for **Verify**.
2. Squash merge with a descriptive Conventional Commit subject. Git integration updates Staging. In parallel, the [workflow](../.github/workflows/portfolio.yml) runs lint, type checks, Vitest, release tests, the Next.js build and Chromium tests.
3. After checks pass, Actions uses GitHub’s read-only Deployments API to check the Vercel bot’s latest Preview for the exact `develop` SHA. The PR links to that deployment. Check the Staging alias separately because GitHub does not report its binding. Each verified update replaces the bot branch and refreshes one release PR. Never commit to that branch yourself.
4. Test the combined changes on Staging. Wait for the latest **Staging and release PR** job, compare the PR’s source SHA with `develop`, and review the latest diff. Leave the PR open to accumulate more changes.
5. **Merge the release PR to publish.** Vercel builds and deploys `master` immediately. In parallel, Actions verifies the snapshot and merged PR, then waits for the public domain’s `/deployment.txt` to match the merged SHA before tagging and publishing GitHub release notes. A failed post-merge check stops the GitHub Release only. Review **Verify** before merging.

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
- Enable Vercel Git deployments for Preview and Production. Set Ignored Build Step to Automatic and expose system environment variables. The [build command](../vercel.json) writes the production marker from `VERCEL_GIT_COMMIT_SHA` only on `master`. Production builds without valid Git metadata fail.
- Keep the GitHub Actions secret `PERSONAL_ACCESS_TOKEN` for the release bot. It needs repository Contents and Pull requests write access, plus Workflows write when pushing workflow changes. It must trigger CI on the release PR. Staging uses the built-in GitHub token. This workflow needs no Vercel secrets.
- Require up-to-date PRs and GitHub Actions **Verify** on both long-lived branches. Block force pushes and deletion. For PRs into `master`, Verify checks the same-repository `automation/release` branch and staged snapshot. The bot needs force-push access on its snapshot branch only.

### First rollout

Merge the workflow update into `develop`. Verify the protected Staging site and wait for the generated **Release v2.0.0** PR. Leave legacy PR #26 unmerged. Until the first release lands, avoid legacy deployment workflows and keep existing secrets intact. The planner expects the old production baseline `8a52cda` and develop ancestor `4529926`.

When ready, merge the verified release PR. Check the homepage, [résumé](https://www.donkeylee.com/resume), production marker and GitHub Release.

## Recovery

- **Verify failed** — run `pnpm verify` and inspect Playwright artifacts in [Actions](https://github.com/Donkey0322/portfolio/actions).
- **Staging did not update** — for GitHub HTTP 401 or 403, check the staging job’s `deployments: read` permission. For a missing Preview, check the Vercel deployment, login protection, branch mapping and Preview variables. Retry the latest `develop` run once the expected commit is ready. The existing PR may still describe the previous commit.
- **Release PR failed to update** — check bot token expiry and workflow permissions. Re-run the latest `develop` workflow. A newer production commit requires a fresh candidate.
- **Deploy failed** — inspect the Vercel build logs and retry the latest approved master deployment in Vercel. Re-running Actions alone cannot deploy the site.
- **Release failed after deployment** — compare the production marker with the Actions SHA. Check domain assignment and tag permissions. Re-run only the failed job. An existing tag pointing elsewhere is rejected.
- **Live regression** — pause merges, use Vercel’s [Instant Rollback](https://vercel.com/docs/instant-rollback), and ship a fix through `develop` and a new release PR. Promote the verified fix to resume automatic domain assignment. Confirm the production marker and retry the release job. Preserve published tags.
