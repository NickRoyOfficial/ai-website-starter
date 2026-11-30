import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { join, posix, resolve, sep } from "node:path";
import { load } from "cheerio";
import { inspectOutput } from "@nickroyofficial/starter-checks/output";
import { resolveSite } from "../src/lib/site.ts";

const examples = [
  { profile: "portfolio", name: "Rook Studio", description: "A creative portfolio with case studies and a simulated project inquiry." },
  { profile: "editorial", name: "Field Notes", description: "An independent journal with an article archive, search, and RSS." },
] as const;
const hosting = process.env.STARTER_EXAMPLE_URL;
const base = hosting ? new URL(hosting) : undefined;
if (base && (base.protocol !== "https:" || base.username || base.password || base.search || base.hash || !base.pathname.endsWith("/"))) {
  throw new Error("Use an HTTPS example gallery URL with a trailing slash.");
}
const output = resolve("dist-examples");
const temporary = await mkdtemp(resolve(".example-build-"));

try {
  for (const { profile } of examples) {
    const directory = join(temporary, profile);
    const env = { ...process.env, SITE_FIXTURE: profile };
    const build = spawnSync(process.execPath, ["tools/astro.ts", "build", "--outDir", directory], { env, stdio: "inherit" });
    if (build.error) throw build.error;
    if (build.status !== 0) throw new Error("Could not build the " + profile + " example.");
    const site = resolveSite(env);
    const publishedUrl = base && new URL(profile + "/", base).href;
    const checks = await inspectOutput(directory, site);
    if (checks.problems.length) throw new Error(checks.problems.join("\n"));

    const report = spawnSync(process.execPath, ["tools/launch.ts", "--json"], { env, encoding: "utf8" });
    if (report.error) throw report.error;
    const launch = JSON.parse(report.stdout);
    if (report.status !== 1 || !launch.blocking || launch.findings.some((item: { location: string }) => item.location === "Project configuration")) {
      throw new Error("Expected only normal preview findings in the " + profile + " launch report.");
    }
    await writeFile(join(directory, "launch-report.json"), JSON.stringify({
      example: profile,
      builtOutput: { pages: checks.pages, scriptBytes: checks.scriptBytes, styleBytes: checks.styleBytes },
      launch,
    }, null, 2) + "\n");

    for (const file of await readdir(directory, { recursive: true })) {
      const html = file.endsWith(".html");
      if (!html && !(publishedUrl && file === "rss.xml")) continue;
      const filename = join(directory, file);
      const source = await readFile(filename, "utf8");
      const value = publishedUrl ? source.replaceAll(site.origin + "/", publishedUrl) : source;
      if (!html) {
        await writeFile(filename, value);
        continue;
      }
      const from = "/" + posix.dirname(file.split(sep).join("/"));
      const $ = load(value);
      for (const attr of ["href", "src", "action"]) {
        $("[" + attr + "]").each((_, element) => {
          const value = $(element).attr(attr);
          if (!value?.startsWith("/") || value.startsWith("//")) return;
          const url = new URL(value, "https://demo.example");
          const path = posix.relative(from, url.pathname) || ".";
          $(element).attr(attr, path + (url.pathname.endsWith("/") ? "/" : "") + url.search + url.hash);
        });
      }
      await writeFile(filename, $.html());
    }
  }

  const links = examples.map(({ profile, name, description }) =>
    '<article><h2><a href="' + profile + '/">' + name + '</a></h2><p>' + description +
    '</p><a href="' + profile + '/launch-report.json">Launch report</a></article>').join("\n");
  await writeFile(join(temporary, "index.html"), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI website starter examples</title><meta name="description" content="Two working previews built with the AI website starter.">
<meta name="robots" content="noindex,follow">
<style>
:root { color-scheme: light dark; font-family: system-ui, sans-serif; }
main { width: min(60rem, 90%); margin: 4rem auto; }
h1 { font-size: clamp(2rem, 6vw, 4rem); line-height: 1.05; }
section { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr)); gap: 1rem; }
article { border: 1px solid GrayText; border-radius: .5rem; padding: 1.5rem; }
</style>
<main><h1>AI website starter examples</h1>
<p>Explore two fictional projects built with the starter. Each launch report shows the work that remains before a client site can go live.</p>
<section aria-label="Example sites">${links}</section>
</main></html>`);
  await writeFile(join(temporary, "_redirects"), "");
  const gallery = await inspectOutput(temporary, resolveSite({ SITE_FIXTURE: "portfolio" }));
  if (gallery.problems.length) throw new Error(gallery.problems.join("\n"));
  await rm(output, { force: true, recursive: true });
  await rename(temporary, output);
  console.log("Built and checked the two example sites in dist-examples/.");
} finally {
  await rm(temporary, { force: true, recursive: true });
}
