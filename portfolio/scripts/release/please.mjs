import { GitHub, Manifest } from "release-please";
import { git, lastSource, manifest, versionFiles } from "./plan.mjs";

export async function buildVersion(github, boundary, depth) {
  // Production tags are on master. Stop at the staged SHA, even on the second release.
  const planner = await Manifest.fromManifest(github, "develop",
    "portfolio/release-please-config.json", manifest,
    { lastReleaseSha: boundary, commitSearchDepth: depth });
  const [pr] = await planner.buildPullRequests();
  if (!pr) return;
  const files = {};
  for (const { path, updater } of pr.updates) {
    if (versionFiles.includes(path)) files[path] = updater.updateContent(git("show", "HEAD:" + path));
  }
  if (!versionFiles.every(p => files[p])) throw new Error("Release Please did not update all version files");
  return { version: pr.version.toString(), files };
}

export async function prepareVersion(master, head) {
  const boundary = lastSource(master);
  git("merge-base", "--is-ancestor", boundary, head);
  const depth = Number(git("rev-list", "--count", boundary + ".." + head)) + 1;
  const [owner, repo] = process.env.GITHUB_REPOSITORY.split("/");
  const github = await GitHub.create({ owner, repo, token: process.env.GH_TOKEN });
  return buildVersion(github, boundary, depth);
}
