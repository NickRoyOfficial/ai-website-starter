import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { lintStyles } from "@nickroyofficial/starter-checks/styles";
import { renderTokenCss, theme, tokenFile, tokenNames } from "./theme.ts";
import { site } from "../src/lib/site.ts";

const project = path.resolve(".");
const design = { tokens: tokenNames, breakpoints: new Set(Object.keys(theme.breakpoints)), roles: theme.roles };
const files = await readdir("src", { recursive: true, withFileTypes: true });
const failures = (await Promise.all(files
  .filter((entry) => entry.isFile() && /\.(css|astro|html|tsx|jsx|ts|js)$/.test(entry.name))
  .map(async (entry) => {
    const file = path.resolve(entry.parentPath, entry.name);
    if (file === tokenFile) return [];
    return lintStyles(path.relative(project, file), await readFile(file, "utf8"), design);
  }))).flat();

renderTokenCss();
if (!Object.hasOwn(theme.themes, site.design.theme)) failures.push("site.config.ts references an unknown theme.");
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Design token checks passed.");
}
