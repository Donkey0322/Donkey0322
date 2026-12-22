// Fetches the profile numbers the cards need and writes profile-stats.json
// to the working directory. Usage: GITHUB_TOKEN=… PROFILE_LOGIN=… node stats.mjs
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const QUERY = `query($login: String!) {
  user(login: $login) {
    createdAt
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
      totalCount
      nodes { stargazerCount primaryLanguage { name } }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
      commitContributionsByRepository(maxRepositories: 100) {
        contributions { totalCount }
        repository { primaryLanguage { name } }
      }
    }
  }
}`;

// Largest-remainder rounding, so the visible percentages add up to 100.
function shares(counts, limit = 4) {
  const sorted = Object.entries(counts)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, limit);
  const rest = sorted.slice(limit).reduce((sum, [, n]) => sum + n, 0);
  if (rest) top.push(["Other", rest]);
  const total = top.reduce((sum, [, n]) => sum + n, 0);
  if (!total) return [];
  const exact = top.map(([name, n]) => ({ name, exact: (n * 100) / total }));
  const result = exact.map((l) => ({ name: l.name, percent: Math.floor(l.exact) }));
  let left = 100 - result.reduce((sum, l) => sum + l.percent, 0);
  for (const i of exact
    .map((l, i) => [l.exact - Math.floor(l.exact), i])
    .sort((a, b) => b[0] - a[0])
    .map(([, i]) => i)) {
    if (left-- <= 0) break;
    result[i].percent++;
  }
  return result;
}

export function summarize(user) {
  const c = user.contributionsCollection;
  const weeks = c.contributionCalendar.weeks.map((w) => ({
    start: w.contributionDays[0].date,
    count: w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0),
  }));
  const byRepo = {};
  for (const repo of user.repositories.nodes) {
    const name = repo.primaryLanguage?.name;
    if (name) byRepo[name] = (byRepo[name] ?? 0) + 1;
  }
  const byCommit = {};
  for (const { contributions, repository } of c.commitContributionsByRepository) {
    const name = repository.primaryLanguage?.name ?? "Other";
    byCommit[name] = (byCommit[name] ?? 0) + contributions.totalCount;
  }
  return {
    joined: Number(user.createdAt.slice(0, 4)),
    contributions: c.contributionCalendar.totalContributions,
    commits: c.totalCommitContributions,
    pullRequests: c.totalPullRequestContributions,
    stars: user.repositories.nodes.reduce((sum, r) => sum + r.stargazerCount, 0),
    // Contributions in private repositories the token cannot itemize. The
    // calendar total already includes them.
    privateContributions: c.restrictedContributionsCount ?? 0,
    repositories: user.repositories.totalCount,
    weeks,
    languages: { byRepo: shares(byRepo), byCommit: shares(byCommit) },
  };
}

if (fileURLToPath(import.meta.url) === resolve(process.argv[1] ?? "")) {
  const { GITHUB_TOKEN: token, PROFILE_LOGIN: login } = process.env;
  if (!token || !login) throw Error("Set GITHUB_TOKEN and PROFILE_LOGIN");
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: "bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const body = await response.json();
  if (!response.ok || body.errors || !body.data?.user)
    throw Error("GitHub GraphQL failed: " + JSON.stringify(body.errors ?? body));
  const stats = summarize(body.data.user);
  writeFileSync("profile-stats.json", JSON.stringify(stats, null, 2) + "\n");
  console.log(`Fetched ${stats.contributions} contributions across ${stats.weeks.length} weeks`);
}
