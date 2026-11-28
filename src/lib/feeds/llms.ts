import type { APIRoute } from "astro";
import { getContent } from "../website.ts";
import { canonicalUrl } from "../discovery.ts";

function line(value: string) {
  return value.replace(/\s+/g, " ").replaceAll("[", "\\[").replaceAll("]", "\\]");
}

export const GET: APIRoute = async () => {
  const { pages, settings } = await getContent();
  const links = pages.filter((page) => page.index && !page.sample && page.path !== "/").map((page) =>
    "- [" + line(page.title) + "](" + canonicalUrl(page.path) + "): " + line(page.summary));
  const text = "# " + line(settings.name) + "\n\n> " + line(settings.description) + "\n\n## Pages\n\n" + links.join("\n") + "\n";
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
