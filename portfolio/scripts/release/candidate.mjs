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

if (command === "version") {
  validateVersion(master, "HEAD^1", head);
} else if (command === "prepare") {
  if (version !== readJson(head, manifest).portfolio) throw new Error("Version and manifest disagree");
  const preview = "[Review Staging](https://staging.donkeylee.com) · [Exact Preview](" + process.env.PREVIEW_URL + ")";
  output("master", master);
  if (version === readJson(master, pkg).version) {
    const { prepareVersion } = await import("./please.mjs");
    const plan = await prepareVersion(master, head);
    if (!plan) {
      console.log("No releasable portfolio changes.");
      process.exit(0);
    }
    for (const [path, content] of Object.entries(plan.files)) writeFileSync(path, content);
    git("add", "--", ...versionFiles);
    const candidate = git("commit-tree", git("write-tree").trim(), "-p", head, "-m", "chore: release v" + plan.version).trim();
    const { notes } = validateVersion(master, head, candidate);
    output("candidate", candidate);
    output("tag", "v" + plan.version);
    output("base", "develop");
    file("release-pr.md", preview + "\n\n**Step 1 of 2.** Review the version and changelog. Merging updates develop and prepares a separate production PR.\n\n" + notes);
  } else {
    if (git("log", "-1", "--first-parent", "--format=%H", "--", manifest).trim() !== head) {
      console.log("A release is awaiting production. Keep later work for the next release.");
      process.exit(0);
    }
    const plan = validateVersion(master, "HEAD^1", head);
    git("restore", "--source=" + master, "--staged", "--", ".", ...sitePaths.map(p => ":!" + p));
    writeFileSync(pkg, plan.metadata);
    git("add", "--", pkg);
    const tree = git("write-tree").trim();
    const candidate = git("commit-tree", tree, "-p", master, "-m", "chore: deploy v" + version).trim();
    validateCandidate(master, candidate, head);
    output("base", "master");
    output("tag", "v" + version);
    output("candidate", candidate);
    file("release-pr.md", preview + "\n\n**Step 2 of 2. Merging deploys v" + version + " to production.**\n\nApproved develop commit: " + head + "\n\n" + plan.notes);
  }
} else if (command === "verify") {
  const { releaseSource } = readJson(head, pkg);
  if (!/^[0-9a-f]{40}$/.test(releaseSource ?? "")) throw new Error("Missing release source");
  git("merge-base", "--is-ancestor", releaseSource, "origin/develop");
  const plan = validateCandidate(git("rev-parse", "HEAD^1").trim(), head, releaseSource);
  output("tag", "v" + plan.version);
  output("source", releaseSource);
  file("notes.md", plan.notes);
} else {
  throw new Error("Expected prepare or verify");
}
