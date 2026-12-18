import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
  const develop = commit({ "package.json": '{"version":"1.6.0"}', site: "old" }, "old version");
  const master = git("commit-tree", "HEAD^{tree}", "-m", "Release 1.6").trim();
  const initial = { master, develop };
  const pond = commit({ site: "pond" }, "feat: new pond");
  const first = releasePlan(master, pond, initial);
  assert.equal(first.version, "2.0.0");
  assert.match(first.notes, /new pond/);
  assert.doesNotMatch(first.notes, /old version/);
  const update = commit({ site: "pond with turtle" }, "feat: add a turtle");
  const combined = releasePlan(master, update, initial);
  assert.match(combined.notes, /new pond/);
  assert.match(combined.notes, /add a turtle/);
  git("switch", "-qc", "candidate");
  const shipped = commit(combined.files, "release v2.0.0");
  validateCandidate(master, shipped, update, initial);
  assert.throws(() => validateCandidate(master, shipped, pond, initial));
  assert.throws(() => releasePlan(shipped, update, initial), /already shipped/);
  const forged = commit({ "CHANGELOG.md": "wrong" }, "edit notes");
  assert.throws(() => validateCandidate(master, forged, update, initial), /Unexpected release/);
  const extra = commit({ ...combined.files, site: "untested" }, "extra code");
  assert.throws(() => validateCandidate(master, extra, update, initial));

  git("switch", "-q", "develop");
  const fix = commit({ site: "fixed" }, "fix: mobile view");
  const second = releasePlan(shipped, fix, initial);
  assert.equal(second.version, "2.0.1");
  assert.doesNotMatch(second.notes, /add a turtle/);
  assert.match(second.files["CHANGELOG.md"], /2\.0\.1[\s\S]+2\.0\.0/);
  assert.equal(JSON.parse(second.files["package.json"]).releaseSource, fix);
});
