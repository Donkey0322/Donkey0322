import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  changelog,
  git,
  lastSource,
  manifest,
  pkg,
  promotion,
  readJson,
  validateCandidate,
  validateVersion,
} from "../../scripts/release/plan.mjs";
import { buildVersion } from "../../scripts/release/please.mjs";

function history(t) {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "portfolio-git-"));
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  git("init", "-q", "-b", "main");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.invalid");
  git("config", "commit.gpgsign", "false");
  mkdirSync("portfolio");
  const config = "portfolio/release-please-config.json";
  const start = commit(
    {
      [config]: readFileSync(join(cwd, "release-please-config.json")),
      [pkg]: JSON.stringify({ name: "next", version: "2.0.0", private: true }),
      [manifest]: '{"portfolio":"2.0.0"}',
      [changelog]: "# Changelog\n\n## v2.0.0\n\nPrevious version\n",
      "README.md": "profile",
    },
    "feat!: import"
  );
  const production = commit(
    { [pkg]: JSON.stringify({ version: "2.0.0", releaseSource: start }) },
    "production"
  );
  git("switch", "-qc", "staging", start);
  return production;
}

function commit(files, message) {
  for (const [name, body] of Object.entries(files)) writeFileSync(name, body);
  git("add", ".");
  git("commit", "-qm", message);
  return git("rev-parse", "HEAD").trim();
}

// Run the actual Release Please planner against a local Git history without API writes.
function plan(production, tagged = false) {
  return buildVersion(
    {
      repository: { owner: "test", repo: "test" },
      getFileJson: (path) => readJson("HEAD", path),
      getFileContentsOnBranch: (path) => ({
        parsedContent: git("show", "HEAD:" + path),
      }),
      async *releaseIterator() {
        if (tagged)
          yield { tagName: "v2.1.0", sha: production, name: "v2.1.0" };
      },
      async *tagIterator() {},
      async *mergeCommitIterator(branch) {
        assert.equal(branch, "main");
        for (const sha of git("rev-list", "HEAD").trim().split("\n")) {
          yield {
            sha,
            message: git("show", "-s", "--format=%B", sha),
            files: git("show", "--format=", "--name-only", sha)
              .trim()
              .split("\n"),
          };
        }
      },
    },
    lastSource(production),
    100
  );
}

test("Release Please skips profile edits and detects a breaking change", async (t) => {
  const production = history(t);
  commit({ "README.md": "user" }, "feat!: profile");
  assert.equal(await plan(production), undefined);
  commit({ "portfolio/site": "new" }, "feat!: redesign");
  assert.equal((await plan(production)).version, "3.0.0");
});

test("workflow-only site changes are releasable and profile automation stays separate", async (t) => {
  const production = history(t);
  mkdirSync(".github/workflows", { recursive: true });
  commit(
    { ".github/workflows/profile-summary-cards.yml": "profile" },
    "ci: update cards"
  );
  assert.equal(await plan(production), undefined);
  commit(
    { ".github/workflows/release.yml": "new" },
    "ci: update release token"
  );
  const release = await plan(production);
  assert.equal(release.version, "2.0.1");
  assert.match(release.files[changelog], /update release token/);
  assert.doesNotMatch(release.files[changelog], /update cards/);
});

test("successive releases use the shipped main SHA and keep profile changes isolated", async (t) => {
  const production = history(t);
  commit({ "portfolio/site": "pond" }, "feat: add koi");
  const first = await plan(production);
  assert.equal(first.version, "2.1.0");
  const approved = commit(first.files, "chore: release v2.1.0");
  const { metadata, notes } = validateVersion(production, "HEAD^1", approved);
  assert.match(notes, /add koi/);
  assert.doesNotMatch(notes, /Previous version/);
  git("switch", "-qc", "release");
  const shipped = commit({ [pkg]: metadata }, "production");
  validateCandidate(production, shipped, approved);
  const leak = commit({ "README.md": "overwritten" }, "profile");
  assert.throws(() => validateCandidate(production, leak, approved));
  git("switch", "-q", "staging");
  const later = commit({ "portfolio/site": "fixed" }, "fix: mobile layout");
  assert.throws(() => validateCandidate(production, shipped, later));
  assert.throws(() => validateVersion(production, approved, later));
  const second = await plan(shipped, true);
  assert.equal(second.version, "2.1.1");
  const next = commit(second.files, "chore: release v2.1.1");
  assert.doesNotMatch(promotion(shipped, next).notes, /add koi/);
  assert.match(second.files[changelog], /mobile layout[\s\S]+add koi/);
});

test("a retry reuses the version commit and promotes only that snapshot", async (t) => {
  const script = join(process.cwd(), "scripts/release/candidate.mjs");
  const production = history(t);
  mkdirSync(".github/workflows", { recursive: true });
  commit(
    {
      "portfolio/site": "pond",
      ".github/workflows/portfolio.yml": "test",
      ".github/workflows/release.yml": "pinned",
    },
    "fix: initial"
  );
  const first = await plan(production);
  const source = commit(first.files, "chore: release v2.0.1");
  commit(
    { "portfolio/site": "later", ".github/workflows/release.yml": "future" },
    "feat: next"
  );
  git("update-ref", "refs/remotes/origin/production", production);
  git("update-ref", "refs/remotes/origin/main", "HEAD");
  const dir = process.cwd();
  function run(command) {
    const output = join(dir, command + ".txt");
    execFileSync(process.execPath, [script, command], {
      env: {
        ...process.env,
        GITHUB_OUTPUT: output,
        RUNNER_TEMP: dir,
        SOURCE_SHA: source,
      },
    });
    return Object.fromEntries(
      readFileSync(output, "utf8")
        .trim()
        .split("\n")
        .map((line) => line.split("="))
    );
  }
  const retry = run("prepare");
  assert.equal(retry.push, undefined);
  assert.equal(retry.source, source);
  const { candidate } = run("promote");
  assert.equal(git("show", candidate + ":portfolio/site"), "pond");
  assert.equal(
    git("show", candidate + ":.github/workflows/release.yml"),
    "pinned"
  );
  assert.equal(readJson(candidate, pkg).releaseSource, source);
  git("switch", "-q", "--detach", candidate);
  assert.equal(run("verify").tag, "v2.0.1");
});
