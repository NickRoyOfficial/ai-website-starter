import { site } from "./site.ts";
import { loadContent } from "./content.ts";

export const indexable = site.mode === "production" && !import.meta.env.DEV;
let published: ReturnType<typeof loadContent> | undefined;

export function getContent() {
  if (import.meta.env.DEV) return loadContent(site, { drafts: process.env.CMS_DRAFTS === "1" });
  published ??= loadContent(site);
  return published;
}
