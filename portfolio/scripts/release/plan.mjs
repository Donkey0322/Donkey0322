import { execFileSync } from "node:child_process";

// Run release scripts at the repository root. Profile files belong to master.
export const sitePaths = ["portfolio", ".github/workflows/portfolio.yml"];
const legacySource = "0ba2df1626c4cb3958a5b97d931c571ce098096b";

export function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

export function nextVersion(previous, commits) {
  if (!/^\d+\.\d+\.\d+$/.test(previous)) throw new Error("Expected a stable release version");
  const [major, minor, patch] = previous.split(".").map(Number);
  if (commits.some(c => /^\w+(?:\([^)]+\))?!: |^BREAKING[ -]CHANGE: /m.test(c.message))) {
    return `${major + 1}.0.0`;
  }
  if (commits.some(c => /^feat(?:\([^)]+\))?: /.test(c.message))) {
    return `${major}.${minor + 1}.0`;
  }
  return `${major}.${minor}.${patch + 1}`;
}

export function releasePlan(master, source) {
  const previous = JSON.parse(git("show", master + ":portfolio/package.json"));
  // Use the migration merge on the new first-parent line as the v2.0.0 boundary.
  const start = previous.releaseSource === legacySource && previous.version === "2.0.0"
    ? git("log", "-1", "--first-parent", "--diff-filter=A", "--format=%H", master, "--", "portfolio/package.json").trim()
    : previous.releaseSource;
  if (![start, source].every(sha => /^[0-9a-f]{40}$/.test(sha))) {
    throw new Error("Missing a release source. Review production history before continuing.");
  }
  git("merge-base", "--is-ancestor", start, source);
  if (start === source) throw new Error("This develop revision has already shipped.");

  const log = git("log", "--first-parent", "-z", "--format=%H%x00%B", start + ".." + source, "--", ...sitePaths);
  const fields = log.split("\0");
  const commits = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    commits.push({ sha: fields[i], message: fields[i + 1].trim() });
  }
  if (!commits.length) throw new Error("No portfolio changes to release.");
  const version = nextVersion(previous.version, commits);
  const pkg = JSON.parse(git("show", source + ":portfolio/package.json"));
  pkg.version = version;
  pkg.releaseSource = source;

  const sections = { Features: [], Fixes: [], "Other changes": [] };
  for (const { message, sha } of commits) {
    const subject = message.split("\n")[0];
    const group = /^feat[(:!]/.test(subject) ? "Features" : /^fix[(:!]/.test(subject) ? "Fixes" : "Other changes";
    sections[group].push(`- ${subject} (${sha.slice(0, 7)})`);
  }
  const notes = Object.entries(sections).filter(([, lines]) => lines.length)
    .map(([heading, lines]) => `### ${heading}\n\n${lines.join("\n")}`).join("\n\n");
  const history = git("show", master + ":portfolio/CHANGELOG.md").replace(/^# Changelog\n+/, "");
  const changelog = `# Changelog\n\n## v${version}\n\n${notes}\n\n${history}`.trimEnd() + "\n";
  return { version, notes, files: { "portfolio/package.json": JSON.stringify(pkg, null, 2) + "\n", "portfolio/CHANGELOG.md": changelog } };
}

export function validateCandidate(master, candidate, source) {
  // No unreviewed application code may enter via the release branch.
  const plan = releasePlan(master, source);
  git("diff", "--exit-code", "--quiet", source, candidate, "--", ...sitePaths, ...Object.keys(plan.files).map(p => ":!" + p));
  git("diff", "--exit-code", "--quiet", master, candidate, "--", ".", ...sitePaths.map(p => ":!" + p));
  for (const [path, expected] of Object.entries(plan.files)) {
    if (git("show", candidate + ":" + path) !== expected) throw new Error("Unexpected release file: " + path);
  }
  return plan;
}
