import { writeFileSync } from "node:fs";

const { VERCEL_ENV, VERCEL_GIT_COMMIT_REF, VERCEL_GIT_COMMIT_SHA } = process.env;
if (VERCEL_ENV === "production") {
  if (VERCEL_GIT_COMMIT_REF !== "master" || !/^[a-f0-9]{40}$/.test(VERCEL_GIT_COMMIT_SHA ?? "")) {
    throw new Error("Production requires a master Git deployment with a full commit SHA.");
  }
  writeFileSync("public/deployment.txt", VERCEL_GIT_COMMIT_SHA + "\n");
}
