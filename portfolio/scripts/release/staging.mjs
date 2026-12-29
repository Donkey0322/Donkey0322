import { appendFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { pathToFileURL } from "node:url";

export async function waitForPreview(env, request = fetch, sleep = delay) {
  const { GITHUB_REPOSITORY: repo, GH_TOKEN: token } = env;
  const sha = env.SOURCE_SHA ?? env.GITHUB_SHA;
  if (!repo || !token || !sha)
    throw new Error("Missing GitHub repository, SHA or token");
  const base = `https://api.github.com/repos/${repo}/deployments`;

  async function read(path) {
    const response = await request(base + path, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      },
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      const hint = [401, 403].includes(response.status)
        ? " Check the job's deployments: read permission."
        : "";
      throw new Error(
        `GitHub Deployments returned HTTP ${response.status}.${hint}`
      );
    }
    return response.json();
  }

  for (let attempt = 1; attempt <= 40; attempt++) {
    const deployments = await read(`?sha=${sha}&environment=Preview`);
    const deployment = deployments.find(
      (d) =>
        d.sha === sha &&
        d.creator?.login === "vercel[bot]" &&
        d.environment === "Preview" &&
        d.production_environment === false
    );
    if (deployment) {
      // Never fall back to an older success after a redeploy failed.
      const [status] = await read(`/${deployment.id}/statuses?per_page=1`);
      if (status && status.creator?.login !== "vercel[bot]")
        throw new Error("Unexpected deployment status author");
      if (status?.state === "success") {
        const url = status.environment_url;
        if (
          !/^https:\/\/portfolio-[a-z0-9]+-donkey0322s-projects\.vercel\.app\/?$/.test(
            url
          )
        ) {
          throw new Error(
            "Unexpected Vercel project URL. Check the deployment in GitHub."
          );
        }
        return url;
      }
      if (["error", "failure", "inactive"].includes(status?.state)) {
        throw new Error(
          `Preview deployment ${deployment.id} is ${status.state}. Check Vercel.`
        );
      }
    }
    if (attempt < 40) await sleep(10000);
  }
  throw new Error(
    `No successful Vercel Preview for ${sha}. Check GitHub Deployments.`
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const url = await waitForPreview(process.env);
  console.log(
    `Vercel confirmed ${process.env.SOURCE_SHA ?? process.env.GITHUB_SHA} at ${url}`
  );
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\n`);
}
