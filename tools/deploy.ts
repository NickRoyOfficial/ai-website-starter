import { spawnSync } from "node:child_process";

if (process.env.SITE_FIXTURE) throw new Error("Unset SITE_FIXTURE before deploying.");

for (const command of [
  ["tools/launch.ts"],
  ["tools/theme-check.ts"],
  ["tools/astro.ts", "build"],
  ["tools/check-output.ts"],
  ["node_modules/wrangler/bin/wrangler.js", "deploy"],
]) {
  const result = spawnSync(process.execPath, command, { stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
