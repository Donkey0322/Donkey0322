import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

const sha = "a".repeat(40);
function workspace(t) {
  const dir = mkdtempSync(join(tmpdir(), "portfolio-release-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("only the production branch may write the live SHA", (t) => {
  const cwd = workspace(t);
  mkdirSync(join(cwd, "public"));
  const marker = join(cwd, "public/deployment.txt");
  const build = (env, ref, commit) =>
    spawnSync(process.execPath, [resolve("scripts/release/marker.mjs")], {
      cwd,
      env: {
        VERCEL_ENV: env,
        VERCEL_GIT_COMMIT_REF: ref,
        VERCEL_GIT_COMMIT_SHA: commit,
      },
    }).status;
  assert.equal(build("preview", "main", sha), 0);
  assert.equal(build("production", "main", sha), 1);
  assert.equal(build("production", "master", sha), 1);
  assert.equal(build("production", "production", "bad"), 1);
  assert.equal(build("production", "production"), 1);
  assert.equal(existsSync(marker), false);
  assert.equal(build("production", "production", sha), 0);
  assert.equal(readFileSync(marker, "utf8"), sha + "\n");
});

test("the release gate retries errors and stale builds and requires the exact SHA", (t) => {
  const cwd = workspace(t);
  const summary = join(cwd, "summary");
  writeFileSync(join(cwd, "sleep"), "#!/bin/sh\nexit 0\n", { mode: 0o755 });
  writeFileSync(
    join(cwd, "curl"),
    `#!/bin/sh
case "$*" in
  *try=1) exit 22 ;;
  *try=2) echo old ;;
  *) echo "$LIVE" ;;
esac
`,
    { mode: 0o755 }
  );
  const check = (live) =>
    spawnSync("bash", [resolve("scripts/release/production.sh")], {
      cwd,
      encoding: "utf8",
      env: {
        PATH: cwd + ":" + process.env.PATH,
        GITHUB_SHA: sha,
        GITHUB_STEP_SUMMARY: summary,
        LIVE: live,
      },
    });
  assert.equal(check(sha + "0").status, 1);
  assert.equal(existsSync(summary), false);
  const result = check(sha);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /2\/40/);
  assert.ok(readFileSync(summary, "utf8").includes(sha));
});
