import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { isProfile } from "../src/lib/profiles.ts";

if (existsSync(".env")) process.loadEnvFile(".env");
const [command, ...flags] = process.argv.slice(2);
if ((command === "dev" || command === "preview") && !flags.includes("--background") && !flags.includes("--ignore-lock")) {
  flags.push("--ignore-lock");
}
const env: NodeJS.ProcessEnv = { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" };
delete env.STARTER_BUILD_SNAPSHOT;
const example = flags.indexOf("--example");
if (example !== -1) {
  const name = flags[example + 1];
  if (!name || !isProfile(name) || (command !== "dev" && command !== "build")) {
    throw new Error("Use --example studio|portfolio|editorial with pnpm dev or pnpm build.");
  }
  env.SITE_FIXTURE = name;
  flags.splice(example, 2);
}
if (command !== "dev") delete env.CMS_DRAFTS;
if (env.CMS_DRAFTS === "1" && flags.some((flag) => flag === "--host" || flag.startsWith("--host="))) {
  throw new Error("CMS draft preview binds to loopback.");
}
let folder: string | undefined;
try {
  if (command === "build") {
    const { resolveSite } = await import("../src/lib/site.ts");
    const { loadContent } = await import("../src/lib/content.ts");
    const { productionIssues } = await import("../src/lib/production.ts");
    const site = resolveSite(env);
    const content = await loadContent(site, { env });
    if (site.mode === "production") {
      const issues = productionIssues(site, content);
      if (issues.length) throw new Error(issues.map(({ location, message }) => location + " " + message).join("\n"));
    }
    folder = await mkdtemp(join(tmpdir(), "starter-content-"));
    env.STARTER_BUILD_SNAPSHOT = join(folder, "content.json");
    await writeFile(env.STARTER_BUILD_SNAPSHOT, JSON.stringify(content), { mode: 0o600 });
  }
  const result = spawnSync(process.execPath, ["./node_modules/astro/bin/astro.mjs", command, ...flags], { stdio: "inherit", env });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (folder) await rm(folder, { force: true, recursive: true });
}
