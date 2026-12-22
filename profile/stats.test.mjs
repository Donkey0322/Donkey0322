import { test } from "node:test";
import assert from "node:assert/strict";
import { summarize } from "./stats.mjs";

const day = (date, contributionCount) => ({ date, contributionCount });
const user = {
  createdAt: "2022-09-06T05:40:45Z",
  repositories: {
    totalCount: 4,
    nodes: [
      { stargazerCount: 3, primaryLanguage: { name: "TypeScript" } },
      { stargazerCount: 1, primaryLanguage: { name: "TypeScript" } },
      { stargazerCount: 0, primaryLanguage: { name: "Python" } },
      { stargazerCount: 2, primaryLanguage: null },
    ],
  },
  contributionsCollection: {
    totalCommitContributions: 30,
    totalPullRequestContributions: 4,
    restrictedContributionsCount: 9,
    contributionCalendar: {
      totalContributions: 35,
      weeks: [
        { contributionDays: [day("2026-01-04", 2), day("2026-01-05", 3)] },
        { contributionDays: [day("2026-01-11", 30)] },
      ],
    },
    commitContributionsByRepository: [
      { contributions: { totalCount: 2 }, repository: { primaryLanguage: { name: "HTML" } } },
      { contributions: { totalCount: 1 }, repository: { primaryLanguage: { name: "HTML" } } },
      { contributions: { totalCount: 1 }, repository: { primaryLanguage: null } },
    ],
  },
};

test("summarizes totals, weekly counts and stars", () => {
  const stats = summarize(user);
  assert.equal(stats.joined, 2022);
  assert.equal(stats.contributions, 35);
  assert.equal(stats.stars, 6);
  assert.equal(stats.repositories, 4);
  assert.equal(stats.privateContributions, 9);
  assert.deepEqual(stats.weeks, [
    { start: "2026-01-04", count: 5 },
    { start: "2026-01-11", count: 30 },
  ]);
});

test("language shares always add up to 100", () => {
  const { byRepo, byCommit } = summarize(user).languages;
  assert.deepEqual(byRepo, [
    { name: "TypeScript", percent: 67 },
    { name: "Python", percent: 33 },
  ]);
  assert.deepEqual(byCommit, [
    { name: "HTML", percent: 75 },
    { name: "Other", percent: 25 },
  ]);
  const many = structuredClone(user);
  many.repositories.nodes = ["A", "B", "C", "D", "E", "F", "G"].map((name) => ({
    stargazerCount: 0,
    primaryLanguage: { name },
  }));
  const shares = summarize(many).languages.byRepo;
  assert.equal(shares.length, 5);
  assert.equal(shares.at(-1).name, "Other");
  assert.equal(shares.reduce((sum, l) => sum + l.percent, 0), 100);
});
