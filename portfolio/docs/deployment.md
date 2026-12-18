# Releasing the portfolio

## Prepare and publish

1. Merge site changes into `develop` using Conventional Commit titles. Review [Staging](https://staging.donkeylee.com). Normal pushes run CI without starting a release.
2. In [Actions → Prepare portfolio release](https://github.com/Donkey0322/Donkey0322/actions/workflows/release.yml), leave the workflow branch on **master** and click **Run workflow**. It always reads the latest develop commit.
3. Release Please calculates the next version and changelog. A dedicated job fast-forwards develop with a single commit changing only `portfolio/package.json`, the manifest and the changelog. The workflow checks the exact Vercel Preview for that commit and opens one PR from `automation/release` into `master`. Follow the PR link in the run summary.
4. Check the PR's exact Preview and **Verify**. If GitHub asks to approve workflow runs, approve CI for the reviewed changes. Merge this PR to deploy. Once the [live SHA](https://www.donkeylee.com/deployment.txt) matches master, Actions tags the commit and publishes the [GitHub Release](https://github.com/Donkey0322/Donkey0322/releases).

If develop advances during version calculation, the push fails safely. Run the workflow again. If the version is committed but unpublished, rerunning resumes that version without including later features. The next release can include them after this one ships. No eligible commits means no new commit or PR.

## One-time setup

- Install [release.yml](../../.github/workflows/release.yml) on the default branch, master, and merge the implementation into develop. Send subsequent changes to both portfolio.yml and release.yml through develop. The production PR carries both files from the pinned version commit. The new dispatch workflow takes effect after that PR lands. Select master when dispatching so the protected environment is available.
- Use the GitHub Actions environment `portfolio-version` with a deployment branch policy allowing only master. Store the private key of a dedicated write-enabled repository deploy key as `PORTFOLIO_VERSION_KEY` in this environment. Only the commit job requests this environment. Any other workflow on master requesting this environment could access it, so review workflow changes carefully.
- Keep deletion and force-push protection on master and develop. Require PRs and the GitHub Actions **Verify** check on both. Give deploy keys an exception only to the develop PR and required checks rules. GitHub grants this exception to the entire deploy-key category. Audit write keys before adding any others. No master bypass is needed.
- In Actions settings allow GitHub Actions to create and approve pull requests. This workflow only opens or updates a PR, with no automatic approval or merge. The PR step uses the repository secret `PORTFOLIO_RELEASE_TOKEN` for the release branch and PR. Scope it to this repository with Contents and Pull requests write access. If missing, the built-in token is used and GitHub may require manual CI approval.
- Vercel builds the `portfolio` directory. Keep master for production and develop for the protected Staging domain. Keep system environment variables enabled. The production snapshot preserves the root profile files on master.

## Version rules and recovery

[Release Please](../release-please-config.json) covers `portfolio/` and the two site workflows. The baseline for [v2.0.0](https://github.com/Donkey0322/portfolio/releases/tag/v2.0.0) is migration merge `b103b9a`. Later releases use the previous production package's `releaseSource`, the pinned develop commit. A fix after 2.0.0 yields 2.0.1, a feature yields 2.1.0 and a breaking change yields 3.0.0.

For a failed version push check the environment, deploy key and develop rules. For a failed Preview check GitHub deployments read permissions and the Vercel build. Retry failed production builds in Vercel. Rerun tagging only on the current master after verifying the live SHA. Roll back regressions in Vercel, preserve published tags and ship a reviewed fix through develop.
