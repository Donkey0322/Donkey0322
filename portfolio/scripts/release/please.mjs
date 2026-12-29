import {
  git,
  lastSource,
  manifest,
  siteWorkflows,
  versionFiles,
} from "./plan.mjs";
import { GitHub, Manifest } from "release-please";

export async function buildVersion(github, boundary, depth) {
  // Production tags are on production. Stop at the staged SHA, even on the second release.
  // Release Please groups files by directory. Map only the two site workflows
  // into the portfolio package for commit classification, leaving Git paths intact.
  const history = Object.create(github);
  history.mergeCommitIterator = async function* (...args) {
    for await (const commit of github.mergeCommitIterator(...args)) {
      const files = commit.files.map((path) =>
        siteWorkflows.includes(path) ? "portfolio/" + path : path
      );
      yield { ...commit, files };
    }
  };
  const planner = await Manifest.fromManifest(
    history,
    "main",
    "portfolio/release-please-config.json",
    manifest,
    { lastReleaseSha: boundary, commitSearchDepth: depth }
  );
  const [pr] = await planner.buildPullRequests();
  if (!pr) return;
  const files = {};
  for (const { path, updater } of pr.updates) {
    if (versionFiles.includes(path))
      files[path] = updater.updateContent(git("show", "HEAD:" + path));
  }
  if (!versionFiles.every((p) => files[p]))
    throw new Error("Release Please did not update all version files");
  return { version: pr.version.toString(), files };
}

export async function prepareVersion(production, head) {
  const boundary = lastSource(production);
  git("merge-base", "--is-ancestor", boundary, head);
  const depth = Number(git("rev-list", "--count", boundary + ".." + head)) + 1;
  const [owner, repo] = process.env.GITHUB_REPOSITORY.split("/");
  const github = await GitHub.create({
    owner,
    repo,
    token: process.env.GH_TOKEN,
  });
  return buildVersion(github, boundary, depth);
}
