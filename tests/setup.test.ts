import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { contentSchema } from "../src/lib/content-schema.ts";
import { profiles, type ProfileName } from "../src/lib/profiles.ts";
import { profileFiles } from "../tools/profile-files.ts";

const cli = fileURLToPath(new URL("../tools/site-init.ts", import.meta.url));
const contentExport = fileURLToPath(new URL("../tools/content-export.ts", import.meta.url));
const check = fileURLToPath(new URL("../tools/check-output.ts", import.meta.url));

test("all launchable profiles start with valid sample pages", async () => {
  for (const profile of Object.keys(profiles) as ProfileName[]) {
    const files = await profileFiles(profile);
    const content = contentSchema.parse(JSON.parse(files["content/site.json"]));
    assert.ok(content.settings.sample && content.pages.every((page) => page.sample));
    assert.equal(content.policies.length, 3);
  }
});

test("site setup previews changes, runs once, and preserves edits", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ai-starter-setup-"));
  const run = (...flags: string[]) => spawnSync(process.execPath, [cli, ...flags], { cwd: directory, encoding: "utf8" });
  const base = await profileFiles("studio");
  const common = ["--profile", "portfolio", "--name", "Example Studio", "--goal", "Collect qualified inquiries",
    "--component-reference", "../design-kit/COMPONENTS.md"];
  try {
    await mkdir(join(directory, "content", "fixtures"), { recursive: true });
    await mkdir(join(directory, "project"));
    for (const file of ["studio", "portfolio"]) {
      await writeFile(join(directory, "content", "fixtures", file + ".json"), await readFile("content/fixtures/" + file + ".json"));
    }
    for (const [file, contents] of Object.entries(base)) {
      await writeFile(join(directory, file), contents);
    }
    const dryRun = run(...common, "--dry-run");
    assert.equal(dryRun.status, 0, dryRun.stderr);
    assert.match(dryRun.stdout, /Would set up portfolio/);
    assert.equal(await readFile(join(directory, "site.config.ts"), "utf8"), base["site.config.ts"]);
    const apply = run(...common);
    assert.equal(apply.status, 0, apply.stderr);
    assert.match(await readFile(join(directory, "site.config.ts"), "utf8"), /"layout": "portfolio"/);
    const briefContents = await readFile(join(directory, "project", "brief.md"), "utf8");
    assert.match(briefContents, /Collect qualified inquiries/);
    assert.match(briefContents, /Component reference \| \.\.\/design-kit\/COMPONENTS\.md/);
    const contentFile = join(directory, "content", "site.json");
    const content = await readFile(contentFile, "utf8");
    const project = contentSchema.parse(JSON.parse(content));
    assert.equal(project.settings.name, "Example Studio");
    assert.equal(project.pages.find(({ path }) => path === "/")?.heading, "Example Studio");
    assert.equal(project.pages.some(({ kind }) => kind === "work"), false);
    assert.ok(project.pages.every(({ sample }) => sample));
    assert.doesNotMatch(content, /Rook|Relay|Shelf/);
    assert.match(run(...common).stdout, /already set up/);
    const brief = join(directory, "project", "brief.md");
    await writeFile(brief, "A customized brief\n");
    assert.equal(run(...common).status, 1);
    assert.equal(await readFile(brief, "utf8"), "A customized brief\n");
    assert.equal(await readFile(contentFile, "utf8"), content);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("build checker distinguishes assets from directories and reports bad fragments", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ai-starter-links-"));
  try {
    await mkdir(join(directory, "assets"));
    await writeFile(join(directory, "_redirects"), "");
    await writeFile(join(directory, "index.html"), '<h1 id="top">Home</h1><meta name="description" content="Home"><meta name="robots" content="noindex"><a href="/assets/">Directory</a><a href="#%ZZ">Malformed</a>');
    const result = spawnSync(process.execPath, [check, directory], { encoding: "utf8", env: { ...process.env, SITE_FIXTURE: "studio" } });
    assert.equal(result.status, 1);
    assert.match(result.stderr, /missing path \/assets\//);
    assert.match(result.stderr, /malformed URL #%ZZ/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("CMS snapshot comparison ignores provider ordering and reports a changed record", async () => {
  const directory = await mkdtemp(join(tmpdir(), "ai-starter-content-"));
  const snapshot = join(directory, "content.json");
  const run = (...flags: string[]) => spawnSync(process.execPath, [contentExport, ...flags], {
    encoding: "utf8", env: { ...process.env, SITE_FIXTURE: "studio" },
  });
  try {
    assert.equal(run(snapshot).status, 0);
    const content = JSON.parse(await readFile(snapshot, "utf8"));
    content.pages.reverse();
    await writeFile(snapshot, JSON.stringify(content));
    assert.equal(run("--compare", snapshot).status, 0);
    content.pages[0].summary = "Different published summary.";
    await writeFile(snapshot, JSON.stringify(content));
    const diff = run("--compare", snapshot);
    assert.equal(diff.status, 1);
    assert.match(diff.stderr, new RegExp("Page " + content.pages[0].id + " changed"));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
