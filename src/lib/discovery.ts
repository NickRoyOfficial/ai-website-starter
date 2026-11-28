import { site } from "./site.ts";
import type { Content } from "./content-schema.ts";

export function publicPages(content: Content) {
  return [
    ...content.pages.filter((page) => page.index && !page.sample).map((page) => ({ path: page.path, title: page.title, description: page.summary, lastModified: page.updatedAt ?? page.publishedAt })),
    { path: "/sitemap/", title: "Sitemap" },
    ...content.policies.filter((policy) => policy.status === "reviewed").map((policy) =>
      ({ path: "/" + policy.id + "/", title: policy.title, lastModified: policy.effectiveDate })),
  ];
}

export function canonicalUrl(path: string) {
  return new URL(path, site.origin).href;
}
