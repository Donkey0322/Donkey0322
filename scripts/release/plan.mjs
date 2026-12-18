import { execFileSync } from "node:child_process";

// PR #29 was squashed. These are the production and development tips at that release.
export const baseline = {
  master: "8a52cdac060d6a59292b48438c0b0802689a5c76",
  develop: "45299262aecdcd67fa2bbb36e1da4f2c7f58c24c",
};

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

export function releasePlan(master, source, initial = baseline) {
  const first = master === initial.master;
  const previous = JSON.parse(git("show", master + ":package.json"));
  const start = first ? initial.develop : previous.releaseSource;
  if (![start, source].every(sha => /^[0-9a-f]{40}$/.test(sha))) {
    throw new Error("Missing a release source. Review production history before continuing.");
  }
  git("merge-base", "--is-ancestor", start, source);
  if (start === source) throw new Error("This develop revision has already shipped.");

  const log = git("log", "--first-parent", "-z", "--format=%H%x00%B", start + ".." + source);
  const fields = log.split("\0");
  const commits = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    commits.push({ sha: fields[i], message: fields[i + 1].trim() });
  }
  const version = first ? "2.0.0" : nextVersion(previous.version, commits);
  const pkg = JSON.parse(git("show", source + ":package.json"));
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
  const history = first ? "" : git("show", master + ":CHANGELOG.md").replace(/^# Changelog\n+/, "");
  const changelog = `# Changelog\n\n## v${version}\n\n${notes}\n\n${history}`.trimEnd() + "\n";
  return { version, notes, files: { "package.json": JSON.stringify(pkg, null, 2) + "\n", "CHANGELOG.md": changelog } };
}

export function validateCandidate(master, candidate, source, initial = baseline) {
  // No unreviewed application code may enter via the release branch.
  const plan = releasePlan(master, source, initial);
  git("diff", "--exit-code", "--quiet", source, candidate, "--", ".", ":!package.json", ":!CHANGELOG.md");
  for (const [path, expected] of Object.entries(plan.files)) {
    if (git("show", candidate + ":" + path) !== expected) throw new Error("Unexpected release file: " + path);
  }
  return plan;
}
