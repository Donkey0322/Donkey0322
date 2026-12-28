import { execFileSync } from "node:child_process";

export const siteWorkflows = [
  ".github/workflows/portfolio.yml",
  ".github/workflows/release.yml",
];
export const sitePaths = ["portfolio", ...siteWorkflows];
export const pkg = "portfolio/package.json";
export const manifest = "portfolio/.release-please-manifest.json";
export const changelog = "portfolio/CHANGELOG.md";
export const versionFiles = [pkg, manifest, changelog];

export function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

export function readJson(ref, file) {
  return JSON.parse(git("show", ref + ":" + file));
}

// v2.0.0 shipped in the original repository before the profile import.
export function lastSource(production) {
  const { version, releaseSource } = readJson(production, pkg);
  if (
    version === "2.0.0" &&
    releaseSource === "0ba2df1626c4cb3958a5b97d931c571ce098096b"
  ) {
    return "b103b9a573bd9e69047e9228a7d584ee8b951efe";
  }
  if (!/^[a-f0-9]{40}$/.test(releaseSource ?? ""))
    throw new Error("Missing production source");
  return releaseSource;
}

export function promotion(production, source) {
  const previous = readJson(production, pkg).version;
  const data = readJson(source, pkg);
  const version = data.version;
  const stable = /^\d+\.\d+\.\d+$/;
  if (
    !stable.test(version) ||
    !stable.test(previous) ||
    version.localeCompare(previous, "en", { numeric: true }) <= 0 ||
    readJson(source, manifest).portfolio !== version
  ) {
    throw new Error(
      "Expected a new stable version matching the Release Please manifest."
    );
  }
  git("merge-base", "--is-ancestor", lastSource(production), source);
  const log = git("show", source + ":" + changelog);
  const [, header, notes] = log.split(/^## (.+)$/m);
  if (
    header?.match(/^v?\[?(\d+\.\d+\.\d+)\b/)?.[1] !== version ||
    !notes?.trim()
  ) {
    throw new Error("Missing changelog entry for " + version);
  }
  return {
    version,
    notes: notes.trim(),
    metadata:
      JSON.stringify({ ...data, releaseSource: source }, null, 2) + "\n",
  };
}

export function validateVersion(production, base, source) {
  git(
    "diff",
    "--exit-code",
    "--quiet",
    base,
    source,
    "--",
    ".",
    ...versionFiles.map((p) => ":!" + p)
  );
  const before = readJson(base, pkg);
  const after = readJson(source, pkg);
  if (
    before.version !== readJson(production, pkg).version ||
    JSON.stringify({ ...before, version: after.version }) !==
      JSON.stringify(after)
  ) {
    throw new Error("A version PR may only bump the package version.");
  }
  return promotion(production, source);
}

export function validateCandidate(production, candidate, source) {
  const plan = promotion(production, source);
  git(
    "diff",
    "--exit-code",
    "--quiet",
    source,
    candidate,
    "--",
    ...sitePaths,
    ":!" + pkg
  );
  git(
    "diff",
    "--exit-code",
    "--quiet",
    production,
    candidate,
    "--",
    ".",
    ...sitePaths.map((p) => ":!" + p)
  );
  if (git("show", candidate + ":" + pkg) !== plan.metadata)
    throw new Error("Unexpected package metadata");
  return plan;
}
