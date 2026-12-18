import { appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, manifest, pkg, validateVersion, readJson, sitePaths, validateCandidate, versionFiles } from "./plan.mjs";

const { RUNNER_TEMP, GITHUB_OUTPUT } = process.env;
const head = git("rev-parse", "HEAD").trim();
const master = git("rev-parse", "origin/master").trim();
const output = (key, value) => appendFileSync(GITHUB_OUTPUT, key + "=" + value + "\n");
const file = (name, text) => writeFileSync(join(RUNNER_TEMP, name), text + "\n");
const version = readJson(head, pkg).version;
const command = process.argv[2];

if (command === "prepare") {
  if (version !== readJson(head, manifest).portfolio) throw new Error("Version and manifest disagree");
  let source;
  if (version === readJson(master, pkg).version) {
    const { prepareVersion } = await import("./please.mjs");
    const plan = await prepareVersion(master, head);
    if (!plan) {
      console.log("No releasable portfolio changes.");
      process.exit(0);
    }
    for (const [path, content] of Object.entries(plan.files)) writeFileSync(path, content);
    git("add", "--", ...versionFiles);
    source = git("commit-tree", git("write-tree").trim(), "-p", head, "-m", "chore: release v" + plan.version).trim();
    output("push", "true");
  } else {
    // Retry a partial run without bumping twice or including newer feature commits.
    source = git("log", "-1", "--first-parent", "--format=%H", "--", manifest).trim();
    if (!source || readJson(source, pkg).version !== version) throw new Error("Cannot locate the pending version");
  }
  const { version: next } = validateVersion(master, source + "^1", source);
  output("source", source);
  output("tag", "v" + next);
  output("master", master);
  output("before", head);
} else if (command === "promote") {
  const source = process.env.SOURCE_SHA;
  if (!/^[0-9a-f]{40}$/.test(source ?? "")) throw new Error("Missing staged commit");
  git("merge-base", "--is-ancestor", source, "origin/develop");
  const plan = validateVersion(master, source + "^1", source);
  git("read-tree", master);
  git("restore", "--source=" + source, "--staged", "--", ...sitePaths);
  writeFileSync(pkg, plan.metadata);
  git("add", "--", pkg);
  const tree = git("write-tree").trim();
  const candidate = git("commit-tree", tree, "-p", master, "-m", "chore: deploy v" + plan.version).trim();
  validateCandidate(master, candidate, source);
  output("candidate", candidate);
  file("release-pr.md", "[Exact Preview](" + process.env.PREVIEW_URL + ") · [Staging](https://staging.donkeylee.com)\n\n" +
    "**Merging deploys v" + plan.version + " to production.**\n\nVersion commit on develop: " + source + "\n\n" + plan.notes);
} else if (command === "verify") {
  const { releaseSource } = readJson(head, pkg);
  if (!/^[0-9a-f]{40}$/.test(releaseSource ?? "")) throw new Error("Missing release source");
  git("merge-base", "--is-ancestor", releaseSource, "origin/develop");
  const base = git("rev-parse", "HEAD^1").trim();
  validateVersion(base, releaseSource + "^1", releaseSource);
  const plan = validateCandidate(base, head, releaseSource);
  output("tag", "v" + plan.version);
  file("notes.md", plan.notes);
} else {
  throw new Error("Expected prepare, promote or verify");
}
