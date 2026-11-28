import type { APIRoute } from "astro";
import { indexable } from "../lib/website.ts";
import { canonicalUrl } from "../lib/discovery.ts";

export const GET: APIRoute = () => new Response(indexable
  ? "User-agent: *\nDisallow: /api/\nSitemap: " + canonicalUrl("/sitemap.xml") + "\n"
  : "User-agent: *\nDisallow: /\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
