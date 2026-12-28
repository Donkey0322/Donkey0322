import assert from "node:assert/strict";
import { test } from "node:test";
import { waitForPreview } from "../../scripts/release/staging.mjs";

const env = {
  GITHUB_REPOSITORY: "test/repo",
  GITHUB_SHA: "abc",
  GH_TOKEN: "test",
};
const creator = { login: "vercel[bot]" };
const deployment = {
  creator,
  id: 12,
  sha: "abc",
  environment: "Preview",
  production_environment: false,
};
const success = {
  creator,
  state: "success",
  environment_url: "https://portfolio-123-donkey0322s-projects.vercel.app",
};
const noRetry = () => assert.fail("Unexpected retry");

test("only accepts the Vercel Preview for this commit after readiness", async () => {
  const responses = [
    [
      { ...deployment, sha: "stale" },
      { ...deployment, production_environment: true },
      { ...deployment, creator: {} },
    ],
    [deployment],
    [{ creator, state: "pending" }],
    [deployment],
    [success],
  ];
  let retries = 0;
  const url = await waitForPreview(
    env,
    async (path) => {
      const result = responses.shift();
      assert.ok(
        path.endsWith(
          result[0].state
            ? "/12/statuses?per_page=1"
            : "?sha=abc&environment=Preview"
        )
      );
      return Response.json(result);
    },
    () => retries++
  );
  assert.equal(retries, 2);
  assert.equal(url, success.environment_url);
});

test("permission errors stop immediately with a useful diagnostic", async () => {
  for (const status of [401, 403]) {
    await assert.rejects(
      waitForPreview(env, async () => new Response(null, { status }), noRetry),
      new RegExp(status + ".*deployments: read")
    );
  }
});

test("failed redeploys, foreign authors and other project URLs cannot approve a release", async () => {
  for (const [status, error] of [
    [{ ...success, state: "failure" }, /failure/],
    [{ ...success, creator: { login: "someone" } }, /author/],
    [
      { ...success, environment_url: "https://other.vercel.app" },
      /project URL/,
    ],
  ]) {
    const results = [[deployment, { ...deployment, id: 11 }], [status]];
    await assert.rejects(
      waitForPreview(env, async () => Response.json(results.shift()), noRetry),
      error
    );
  }
});

test("manual dispatch verifies the new main commit instead of the dispatch SHA", async () => {
  const responses = [[deployment], [success]];
  const url = await waitForPreview(
    { ...env, GITHUB_SHA: "before-version", SOURCE_SHA: "abc" },
    async (path) => {
      if (responses.length === 2) assert.match(path, /sha=abc&/);
      return Response.json(responses.shift());
    },
    noRetry
  );
  assert.equal(url, success.environment_url);
});
