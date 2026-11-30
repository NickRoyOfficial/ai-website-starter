import type { APIRoute } from "astro";
import { getContent } from "../website.ts";
import { canonicalUrl } from "../discovery.ts";
import { site } from "../site.ts";
import { escapeXml as xml } from "../markup.ts";

export const GET: APIRoute = async () => {
  const { pages, settings } = await getContent();
  const example = site.mode === "preview" && process.env.SITE_FIXTURE === "editorial";
  const entries = pages.filter((page) => page.kind === "article" && page.index && (!page.sample || example) && page.publishedAt)
    .sort((a, b) => b.publishedAt!.localeCompare(a.publishedAt!)).slice(0, 30);
  const body = ['<?xml version="1.0" encoding="UTF-8"?>', '<rss version="2.0"><channel>',
    "<title>" + xml(settings.name) + "</title>",
    "<description>" + xml(settings.description) + "</description>",
    "<link>" + xml(canonicalUrl("/")) + "</link>",
    ...entries.map((entry) => "<item><title>" + xml(entry.title) + "</title><description>" + xml(entry.summary) +
      "</description><link>" + xml(canonicalUrl(entry.path)) + "</link><guid>" + xml(canonicalUrl(entry.path)) +
      "</guid><pubDate>" + new Date(entry.publishedAt!).toUTCString() + "</pubDate></item>"),
    "</channel></rss>"].join("\n");
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
