import { existsSync } from "node:fs";
import { contentPrerequisites, loadContent } from "../src/lib/content.ts";
import { resolveSite } from "../src/lib/site.ts";
import { theme } from "./theme.ts";

if (existsSync(".env")) process.loadEnvFile(".env");
const site = resolveSite();
const [major, minor, patch] = process.versions.node.split(".").map(Number);
if (major !== 24 || minor < 22 || (minor === 22 && patch < 3)) throw new Error("Use the Node version in .node-version.");
if (!Object.hasOwn(theme.themes, site.design.theme)) throw new Error("Unknown theme: " + site.design.theme);

const missing = contentPrerequisites(site, process.env, process.env.CMS_DRAFTS === "1");
if (missing.length) {
  console.error("Missing " + missing.join(", ") + ". Select local in site.config.ts to work without CMS credentials.");
  process.exitCode = 1;
} else {
  const content = await loadContent(site, { drafts: process.env.CMS_DRAFTS === "1" });
  console.log("Ready for preview. " + content.pages.length + " pages from " + site.content.provider + " content.");
  const notes = [
    ...(site.mode === "preview" ? ["Preview configuration is active."] : []),
    ...(site.contact.mode === "preview" ? ["Contact submissions are simulated."] : []),
    ...(content.settings.sample ? ["Sample business details require replacement before launch."] : []),
  ];
  notes.forEach((note) => console.log(note));
}
