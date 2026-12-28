import { fileURLToPath } from "node:url";

/** @type {import("prettier").Config & import("@ianvs/prettier-plugin-sort-imports").PluginConfig} */
export default {
  trailingComma: "es5",
  // A full path, because Prettier looks up plugin names from the folder the
  // editor has open, which is the repository root.
  plugins: [
    fileURLToPath(import.meta.resolve("@ianvs/prettier-plugin-sort-imports")),
  ],
  // Packages, "@/" modules, then styles. Types stay with their module.
  importOrder: [
    "<BUILTIN_MODULES>",
    "<THIRD_PARTY_MODULES>",
    "",
    "^@/(?!.*\\.css$)",
    "",
    "\\.css$",
  ],
};
