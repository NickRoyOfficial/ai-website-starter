import type { APIRoute } from "astro";
import { getContent, indexable } from "../lib/website.ts";
import { canonicalUrl, publicPages } from "../lib/discovery.ts";
import { escapeXml } from "../lib/markup.ts";

export const GET: APIRoute = async () => {
  const content = await getContent();
  const entries = indexable ? publicPages(content).map(({ path, ...page }) =>
    "<url><loc>" + escapeXml(canonicalUrl(path)) + "</loc>" +
    ("lastModified" in page && page.lastModified ? "<lastmod>" + page.lastModified + "</lastmod>" : "") + "</url>") : [];
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    entries.join("\n") + "\n</urlset>\n", { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
