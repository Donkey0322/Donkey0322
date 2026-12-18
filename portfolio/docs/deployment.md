# Portfolio migration and releases

## Cutover checklist

The original [v2.0.0](https://github.com/Donkey0322/portfolio/releases/tag/v2.0.0) remains published in the old repository. Its production commit is `222b11c268e84e5f4fadba0edbdffd462d07df2f` and its development source is `0ba2df1626c4cb3958a5b97d931c571ce098096b`. The import commit joins both histories to the profile history. The new repository runs verification only until explicitly enabled.

1. Merge the migration PR with **Create a merge commit** to retain the imported histories. Avoid squash or rebase for this PR. Keep the default branch at `master`. Create `develop` from the resulting merge.
2. Confirm the profile renders all five SVGs from `profile-cards`. Run the profile workflow manually on master to test updates. It uses the existing `SUMMARY_CARDS_TOKEN` to read statistics and the repository token to write the cards branch. The old images on master remain available for old links.
3. Require PRs and the GitHub Actions **Verify** check on master and develop. Block force pushes and deletion on both. Allow the release bot to update its own `automation/release` branch. Configure `PERSONAL_ACCESS_TOKEN` in the new repository with Contents and Pull requests write access and Workflows write for workflow changes. Do not expose it to PR jobs.
4. Before switching production, validate an isolated Preview. Reconnect the existing Vercel project to this repository, set Root Directory to `portfolio`, production branch to master and the protected staging domain to the develop Preview. Keep system environment variables enabled. Exclude profile-cards from Git builds and skip builds for profile-only changes. Check Git integration permissions and both domains. Keep the old project settings available for rollback.
5. Set the Actions repository variable `PORTFOLIO_RELEASE_ENABLED` to `true` only after cutover. Its absence blocks release automation. Vercel Git deployment is separate and starts on a production branch update once connected. Leave the old repository available until the entire flow has been verified.

## Day-to-day workflow after cutover

- Open site PRs against develop. Use Conventional Commit squash titles. Review the Preview and **Verify**. Root profile-only changes target master and skip site tests.
- The [workflow](../../.github/workflows/portfolio.yml) checks the Vercel bot's Preview for the exact develop SHA. Check [Staging](https://staging.donkeylee.com) and the latest release PR before approving. A failed staging check may leave an older PR open.
- The [planner](../scripts/release/plan.mjs) counts only portfolio and portfolio workflow commits since the last shipped source. The first boundary is the migration merge. A fix after v2.0.0 yields 2.0.1, a feature yields 2.1.0 and a breaking change yields 3.0.0. Subsequent releases use the production package's releaseSource. Keep develop history intact.
- Run package commands in `portfolio/` and release automation from the repository root. The candidate copies the staged site and site workflow, regenerates the version and changelog and preserves the rest of master. The release PR must come from this repository's automation/release branch.
- Merging the release PR triggers Vercel production deployment. GitHub Actions checks the merged PR, current master and [live SHA](https://www.donkeylee.com/deployment.txt) before tagging. A failed post-merge check blocks the GitHub Release only.

## Recovery

Check [Actions](https://github.com/Donkey0322/Donkey0322/actions) and the Vercel deployment logs. For staging authorization errors check deployments read access. For bot PR failures check token expiry, workflow permissions and the latest develop SHA. Retry production builds in Vercel. Retry tagging only for the current approved master commit once the live SHA matches. For a live regression roll back in Vercel and ship a reviewed fix via develop. Preserve published tags.
