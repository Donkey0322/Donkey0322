# Releasing the portfolio

## What to review

1. Merge a site change into `develop` with a Conventional Commit title. Review [Staging](https://staging.donkeylee.com). The workflow waits for the Vercel bot to confirm the Preview for the exact commit.
2. **Release v… → develop** updates the version in `portfolio/package.json`, the Release Please manifest and the changelog. Review the notes and merge when the batch is ready. Until then, new eligible changes refresh this PR.
3. **Deploy v… to production → master** contains the approved site and site workflow plus its source SHA. Review the exact Preview linked in this PR. Merging here deploys [the live site](https://www.donkeylee.com). Later changes on develop stay out of this snapshot.
4. Check the [live marker](https://www.donkeylee.com/deployment.txt) and [GitHub Releases](https://github.com/Donkey0322/Donkey0322/releases). The tag points to the merged master commit. Publishing waits for the public domain to serve this commit.

Both PRs require manual merges. If GitHub shows **Approve workflows to run**, approve CI for the reviewed bot changes. This starts checks only. Do not edit the bot branches. While a production PR is pending, new work can continue on develop. After deployment, the next site push starts the next batch. If work accumulated, you can also rerun the latest develop push after publication.

## Settings

- Keep master as the default branch. Require up-to-date PRs and **Verify** on master and develop. Block force pushes and deletion on both. Allow the bot to replace only its own `automation/version` and `automation/release` branches in this workflow.
- The [workflow](../../.github/workflows/portfolio.yml) uses the built-in GitHub token. In Settings → Actions → General, allow GitHub Actions to create and approve pull requests. The workflow only creates or updates PRs. Set the repository Actions variable `PORTFOLIO_RELEASE_ENABLED` to `true` to enable release automation. Removing it pauses automation. Vercel still deploys master independently.
- Vercel uses the `portfolio` root directory, master for production and the protected develop Preview for Staging. Keep system environment variables enabled. Profile-only changes on master and the separate profile-cards branch stay outside site releases.

## Version rules

The [Release Please configuration](../release-please-config.json) scopes versioning to `portfolio/`. The pinned Release Please library calculates the three file updates. Actions handles the two manual PRs and the deployment check. A fix after 2.0.0 yields 2.0.1, a feature yields 2.1.0 and a breaking change yields 3.0.0. Profile changes are excluded.

The first baseline is migration merge `b103b9a` for [v2.0.0](https://github.com/Donkey0322/portfolio/releases/tag/v2.0.0). Subsequent calculations start at the previous production package's `releaseSource`, the approved develop SHA. Keep develop history intact. Only production adds this field.

## Recovery

Inspect [Actions](https://github.com/Donkey0322/Donkey0322/actions) and the Vercel build logs. For staging HTTP 403 check deployments read permission. For PR creation errors check repository workflow permissions. Re-run the failed develop job for the approved commit if the production PR was never created. Retry failed production builds in Vercel. Re-run tagging only on the current master after verifying the live SHA. Roll back regressions in Vercel and ship a fix through develop. Preserve published tags.
