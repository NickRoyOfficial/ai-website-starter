import { z } from "zod";
import { pathSchema } from "./config.ts";

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/).max(80);
const date = z.iso.date();
const localAsset = /^\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp|avif|gif|svg)$/i;
const asset = z.string().refine((value) => {
  if (localAsset.test(value)) return true;
  try {
    const url = new URL(value);
    const local = url.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname);
    return (url.protocol === "https:" || local) && !url.username && !url.password;
  } catch {
    return false;
  }
}, "Use a local image asset or an HTTPS URL.");

const image = z.object({ src: asset, alt: text, width: z.number().int().positive(), height: z.number().int().positive() });
const navLink = z.object({ label: text, path: pathSchema });
const sectionBase = z.object({ id, heading: text });
export const sectionsSchema = z.array(z.discriminatedUnion("kind", [
  sectionBase.extend({
    kind: z.literal("cards"),
    items: z.array(z.object({ title: text, summary: text, link: navLink.optional() })).min(1),
  }),
  sectionBase.extend({
    kind: z.literal("faq"),
    items: z.array(z.object({ question: text, answer: text })).min(1),
  }),
  sectionBase.extend({ kind: z.literal("cta"), body: z.string().default(""), action: navLink }),
])).superRefine((sections, ctx) => {
  const used = new Set<string>();
  for (const [index, section] of sections.entries()) {
    if (used.has(section.id)) {
      ctx.addIssue({ code: "custom", path: [index, "id"], message: "Duplicate section ID " + section.id });
    }
    used.add(section.id);
  }
});
export type PageSection = z.output<typeof sectionsSchema>[number];

const policy = z.object({
  id: z.enum(["privacy", "terms", "cookies"]),
  title: text,
  body: text,
  status: z.enum(["draft", "reviewed"]),
  effectiveDate: date.optional(),
  reviewedBy: text.optional(),
});

export const pageSchema = z.object({
  id,
  path: pathSchema,
  kind: z.enum(["home", "page", "contact", "listing", "service", "work", "article"]),
  title: text,
  summary: text,
  body: z.string().default(""),
  heading: text.optional(),
  image: image.optional(),
  cta: navLink.optional(),
  sections: sectionsSchema.default([]),
  collection: z.enum(["service", "work", "article"]).optional(),
  publishedAt: date.optional(),
  updatedAt: date.optional(),
  author: text.optional(),
  index: z.boolean().default(true),
  sample: z.boolean().default(false),
}).superRefine((page, ctx) => {
  if ((page.path === "/") !== (page.kind === "home")) {
    ctx.addIssue({ code: "custom", path: ["kind"], message: "The home page must use / and the home template." });
  }
  if (page.kind === "listing" && !page.collection) {
    ctx.addIssue({ code: "custom", path: ["collection"], message: "A listing needs a collection." });
  }
  if (page.kind === "article" && !page.publishedAt) {
    ctx.addIssue({ code: "custom", path: ["publishedAt"], message: "An article needs a publication date." });
  }
});

export function sectionLinks(section: PageSection) {
  if (section.kind === "cta") return [section.action];
  if (section.kind === "cards") return section.items.flatMap(({ link }) => link ? [link] : []);
  return [];
}

export const contentSchema = z.object({
  settings: z.object({
    name: text,
    description: text,
    nav: z.array(navLink),
    contactEmail: z.email().optional(),
    logo: image.optional(),
    shareImage: image.optional(),
    businessType: z.enum(["Organization", "LocalBusiness"]).default("Organization"),
    sample: z.boolean().default(false),
  }),
  pages: z.array(pageSchema).min(1),
  policies: z.array(policy),
  redirects: z.array(z.object({ from: pathSchema, to: pathSchema, status: z.union([z.literal(301), z.literal(308)]).default(301) })).default([]),
}).superRefine(({ pages, settings, policies, redirects }, ctx) => {
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
  const routes = new Set(["/sitemap/"]);
  const ids = new Set<string>();
  for (const [index, page] of pages.entries()) {
    if (routes.has(page.path) || /^\/(?:api|style-guide|404|privacy|terms|cookies|search)(?:\/|$)/.test(page.path)) {
      issue(["pages", index, "path"], "Duplicate or reserved path " + page.path);
    }
    if (ids.has(page.id)) issue(["pages", index, "id"], "Duplicate page ID " + page.id);
    routes.add(page.path);
    ids.add(page.id);
  }
  if (!routes.has("/")) issue(["pages"], "A home page at / is required.");
  const policyIds = new Set<string>();
  for (const [index, policy] of policies.entries()) {
    if (policyIds.has(policy.id)) issue(["policies", index, "id"], "Duplicate policy " + policy.id);
    if (policy.status === "reviewed" && (!policy.effectiveDate || !policy.reviewedBy)) {
      issue(["policies", index], "Reviewed policies require an effective date and reviewer.");
    }
    routes.add("/" + policy.id + "/");
    policyIds.add(policy.id);
  }
  for (const [index, link] of settings.nav.entries()) {
    if (!routes.has(link.path)) issue(["settings", "nav", index], "Unknown destination " + link.path);
  }
  for (const [index, page] of pages.entries()) {
    if (page.cta && !routes.has(page.cta.path)) issue(["pages", index, "cta"], "Unknown destination " + page.cta.path);
    for (const [sectionIndex, section] of page.sections.entries()) {
      for (const link of sectionLinks(section)) {
        if (!routes.has(link.path)) issue(["pages", index, "sections", sectionIndex], "Unknown destination " + link.path);
      }
    }
  }
  const sources = new Set<string>();
  for (const [index, redirect] of redirects.entries()) {
    const reserved = /^\/(?:api|style-guide|404|privacy|terms|cookies|sitemap|search)(?:\/|$)/.test(redirect.from);
    if (routes.has(redirect.from) || sources.has(redirect.from) || reserved) {
      issue(["redirects", index, "from"], "Redirect source collides with a route or another redirect.");
    }
    if (!routes.has(redirect.to)) issue(["redirects", index, "to"], "Redirect must lead directly to a published route.");
    sources.add(redirect.from);
  }
});

export type Content = z.output<typeof contentSchema>;
export type Page = z.output<typeof pageSchema>;
