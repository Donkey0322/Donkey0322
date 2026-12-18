import { appendFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { git, releasePlan, sitePaths, validateCandidate } from "./plan.mjs";

const { RUNNER_TEMP, GITHUB_OUTPUT } = process.env;
const head = git("rev-parse", "HEAD").trim();
const command = process.argv[2];
let plan;
if (command === "prepare") {
  const master = git("rev-parse", "origin/master").trim();
  plan = releasePlan(master, head);
  git("restore", "--source=" + master, "--staged", "--", ".", ...sitePaths.map(p => ":!" + p));
  for (const [path, content] of Object.entries(plan.files)) writeFileSync(path, content);
  git("add", "--", ...Object.keys(plan.files));

  // A single commit based on master keeps the release diff clean across squash merges.
  const tree = git("write-tree").trim();
  const candidate = git("commit-tree", tree, "-p", master, "-m", "chore: release v" + plan.version).trim();
  validateCandidate(master, candidate, head);
  appendFileSync(GITHUB_OUTPUT, `candidate=${candidate}\nmaster=${master}\n`);
  const intro = `[Review Staging](https://staging.donkeylee.com) · develop \`${head}\``;
  const preview = process.env.PREVIEW_URL ? " · [Exact Preview](" + process.env.PREVIEW_URL + ")" : "";
  writeFileSync(join(RUNNER_TEMP, "release-pr.md"),
    `${intro}${preview}\n\n**Merging this PR deploys v${plan.version} to production.**\n\n${plan.notes}\n`);
} else if (command === "verify") {
  const base = git("rev-parse", "HEAD^1").trim();
  const { releaseSource } = JSON.parse(git("show", "HEAD:portfolio/package.json"));
  const develop = git("rev-parse", "origin/develop").trim();
  if (process.env.GITHUB_EVENT_NAME === "pull_request" && develop !== releaseSource) {
    throw new Error("Wait for the release PR to include the latest Staging build.");
  }
  git("merge-base", "--is-ancestor", releaseSource, develop);
  plan = validateCandidate(base, head, releaseSource);
  writeFileSync(join(RUNNER_TEMP, "notes.md"), plan.notes + "\n");
} else {
  throw new Error("Expected prepare or verify");
}
appendFileSync(GITHUB_OUTPUT, `tag=v${plan.version}\n`);
