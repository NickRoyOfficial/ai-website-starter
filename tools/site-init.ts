import { randomUUID } from "node:crypto";
import { open, readFile, rename, rm, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { isProfile, profiles } from "../src/lib/profiles.ts";
import { profileFiles } from "./profile-files.ts";

function oneLine(value: string | undefined, flag: string) {
  if (value === undefined) return;
  if (!value.trim() || /[\r\n<>]/.test(value)) throw new Error(flag + " must be a non-empty line of plain text.");
  return value.trim();
}

async function replaceFile(path: string, contents: string) {
  const temporary = path + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temporary, contents, { flag: "wx" });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true });
  }
}

async function main() {
  const { values } = parseArgs({ options: {
    profile: { type: "string" },
    name: { type: "string" },
    goal: { type: "string" },
    description: { type: "string" },
    origin: { type: "string" },
    "component-reference": { type: "string" },
    "dry-run": { type: "boolean" },
    help: { type: "boolean" },
  } });
  if (values.help || !process.argv.slice(2).length) {
    console.log("pnpm site:init --profile studio|portfolio|editorial [--name NAME] [--goal GOAL] [--description SUMMARY] [--origin HTTPS_ORIGIN] [--component-reference REPO_OR_MD] [--dry-run]");
    for (const [key, preset] of Object.entries(profiles)) console.log("  " + key + "  " + preset.label);
    return;
  }
  if (!values.profile || !isProfile(values.profile)) throw new Error("Choose studio, portfolio, or editorial with --profile.");

  const plan = await profileFiles(values.profile, {
    name: oneLine(values.name, "--name"),
    goal: oneLine(values.goal, "--goal"),
    description: oneLine(values.description, "--description"),
    origin: oneLine(values.origin, "--origin"),
    componentReference: oneLine(values["component-reference"], "--component-reference"),
  });
  const defaults = await profileFiles("studio");
  const lockPath = "project/.site-init.lock";
  const lock = values["dry-run"] ? undefined : await open(lockPath, "wx").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "EEXIST") throw new Error("Another setup is using the project. If it was interrupted, check it is stopped and remove " + lockPath + " before retrying.");
    throw error;
  });

  try {
    const changes: { path: keyof typeof plan; before: string; after: string }[] = [];
    for (const path of Object.keys(plan) as (keyof typeof plan)[]) {
      const before = await readFile(path, "utf8");
      const normalized = before.replaceAll("\r\n", "\n");
      const after = plan[path];
      if (normalized === after) continue;
      if (normalized !== defaults[path]) throw new Error(path + " has project changes. Use a fresh checkout for initialization or edit this project directly.");
      changes.push({ path, before, after });
    }

    if (!changes.length) {
      console.log("The selected profile is already set up.");
      return;
    }
    if (values["dry-run"]) {
      console.log("Would set up " + values.profile + ": " + changes.map(({ path }) => path).join(", "));
      return;
    }

    const applied: typeof changes = [];
    try {
      for (const change of changes) {
        if (await readFile(change.path, "utf8") !== change.before) throw new Error(change.path + " changed during setup. Re-run setup after reviewing it.");
        await replaceFile(change.path, change.after);
        applied.push(change);
      }
    } catch (error) {
      for (const change of applied.reverse()) {
        if (await readFile(change.path, "utf8") === change.after) await replaceFile(change.path, change.before);
      }
      throw error;
    }
    console.log("Set up " + values.profile + ". Run pnpm dev for the preview. Complete the project copy before launch.");
  } finally {
    if (lock) {
      await lock.close();
      await rm(lockPath, { force: true });
    }
  }
}

try {
  await main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
