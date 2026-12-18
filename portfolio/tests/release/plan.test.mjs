import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { git, nextVersion, releasePlan, validateCandidate } from "../../scripts/release/plan.mjs";

test("the highest impact change in a batch determines the next version", () => {
  const bump = (...messages) => nextVersion("2.4.9", messages.map(message => ({ message })));
  assert.equal(bump("fix: spacing", "docs: update contact"), "2.4.10");
  assert.equal(bump("feat(pond): add a turtle", "fix: spacing"), "2.5.0");
  assert.equal(bump("feat: rain", "refactor(router)!: rename projects"), "3.0.0");
  assert.equal(bump("fix: routes\n\nBREAKING CHANGE: remove the gallery"), "3.0.0");
});

test("one staged tree per release, including a previously squashed production history", t => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "portfolio-git-"));
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  git("init", "-q", "-b", "develop");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.invalid");
  git("config", "commit.gpgsign", "false");
  function commit(files, message) {
    for (const [name, body] of Object.entries(files)) writeFileSync(name, body);
    git("add", ".");
    git("commit", "-qm", message);
    return git("rev-parse", "HEAD").trim();
  }
  mkdirSync("portfolio");
  const site = "portfolio/index";
  const pkg = "portfolio/package.json";
  const changelog = "portfolio/CHANGELOG.md";
  const master = commit({
    [pkg]: JSON.stringify({ version: "2.0.0", releaseSource: "0ba2df1626c4cb3958a5b97d931c571ce098096b" }),
    [changelog]: "# Changelog\n\n## v2.0.0\n",
    [site]: "pond",
    "README.md": "profile",
  }, "feat: import website");
  const profile = commit({ "README.md": "new profile" }, "feat!: update profile");
  assert.throws(() => releasePlan(master, profile), /No portfolio changes/);
  const update = commit({ [site]: "turtle" }, "feat: add a turtle");
  const combined = releasePlan(master, update);
  assert.equal(combined.version, "2.1.0");
  assert.doesNotMatch(combined.notes, /profile|import/);
  git("switch", "-qc", "candidate");
  const leak = commit(combined.files, "leak profile edit");
  assert.throws(() => validateCandidate(master, leak, update));
  const shipped = commit({ "README.md": "profile" }, "preserve profile");
  validateCandidate(master, shipped, update);
  assert.throws(() => releasePlan(shipped, update), /already shipped/);
  const forged = commit({ [changelog]: "wrong" }, "edit notes");
  assert.throws(() => validateCandidate(master, forged, update), /Unexpected release/);
  const extra = commit({ ...combined.files, [site]: "untested" }, "extra code");
  assert.throws(() => validateCandidate(master, extra, update));
  git("switch", "-q", "develop");
  const fix = commit({ [site]: "fixed" }, "fix: mobile view");
  const second = releasePlan(shipped, fix);
  assert.equal(second.version, "2.1.1");
  assert.doesNotMatch(second.notes, /add a turtle/);
  assert.match(second.files[changelog], /2\.1\.1[\s\S]+2\.1\.0/);
  assert.equal(JSON.parse(second.files[pkg]).releaseSource, fix);
});
