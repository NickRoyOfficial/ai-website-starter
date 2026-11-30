import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { load } from "cheerio";

/**
 * @param {string} directory
 * @param {{ origin: string, mode: "preview" | "production", budgets: { pageBytes: number, scriptBytes: number, styleBytes: number } }} site
 */
export async function inspectOutput(directory, site) {
  const output = resolve(directory);
  /** @type {string[]} */
  const problems = [];
  /** @type {Map<string, { ids: Set<string>, links: string[] }>} */
  const pages = new Map();
  const assets = new Set();
  let scripts = 0;
  let styles = 0;
  const files = await readdir(output, { recursive: true });
  for (const file of files) {
    const filename = resolve(output, file);
    const info = await stat(filename);
    if (!info.isFile()) continue;
    const assetPath = "/" + relative(output, filename).split(sep).join("/");
    assets.add(assetPath);
    if (filename.endsWith(".js")) scripts += info.size;
    if (filename.endsWith(".css")) styles += info.size;
    if (!filename.endsWith(".html")) continue;
    if (info.size > site.budgets.pageBytes) problems.push(file + " exceeds the HTML byte budget.");
    const url = assetPath.replace(/(?:^|\/)index\.html$/, "/");
    const $ = load(await readFile(filename, "utf8"));
    if ($("h1").length !== 1) problems.push(url + " needs exactly one H1.");
    if (!$('meta[name="description"]').attr("content")) problems.push(url + " is missing its description.");
    if (site.mode === "preview" && !$('meta[name="robots"]').attr("content")?.includes("noindex")) problems.push(url + " is missing preview noindex.");
    const links = $('a[href], link[rel="stylesheet"], link[rel="icon"], link[rel="alternate"], script[src], img[src]')
      .map((_, element) => $(element).attr("href") ?? $(element).attr("src") ?? "").get();
    const ids = new Set($("[id]").map((_, element) => $(element).attr("id") ?? "").get());
    pages.set(url, { links, ids });
  }

  if (!pages.has("/")) problems.push("The homepage is missing.");
  if (scripts > site.budgets.scriptBytes) problems.push("JavaScript exceeds the byte budget: " + scripts);
  if (styles > site.budgets.styleBytes) problems.push("CSS exceeds the byte budget: " + styles);
  const redirects = new Set((await readFile(resolve(output, "_redirects"), "utf8")).split("\n").filter(Boolean).map((line) => line.split(" ")[0]));
  for (const [path, { links }] of pages) {
    for (const href of links) {
      try {
        const url = new URL(href, site.origin + path);
        if (url.origin !== site.origin) continue;
        const target = decodeURIComponent(url.pathname);
        const targetPage = pages.get(target) ?? pages.get(target + "/");
        if (targetPage) {
          if (url.hash && !targetPage.ids.has(decodeURIComponent(url.hash.slice(1)))) problems.push(path + " links to missing anchor " + href);
        } else if (!redirects.has(target) && !assets.has(target)) {
          problems.push(path + " links to missing path " + href);
        }
      } catch {
        problems.push(path + " links to malformed URL " + href);
      }
    }
  }
  return { problems, pages: pages.size, scriptBytes: scripts, styleBytes: styles };
}
