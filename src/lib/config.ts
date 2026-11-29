import { z } from "zod";

export const pathSchema = z.string().regex(/^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*$/, "Use a rooted path with a trailing slash.");
const originSchema = z.url({ protocol: /^https$/ }).refine((value) => {
  const url = new URL(value);
  return value === url.origin;
}, "Use an HTTPS origin without a trailing slash.");

const integrationSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]+$/),
  name: z.string().min(1),
  provider: z.string().min(1),
  category: z.enum(["functional", "analytics", "marketing"]),
  kind: z.enum(["script", "embed"]),
  url: z.url({ protocol: /^https$/ }).refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password;
  }),
  purpose: z.string().min(1),
  data: z.string().min(1),
  retention: z.string().min(1),
  saleOrSharing: z.boolean().default(false),
  networkOrigins: z.array(originSchema).default([]),
  storageKeys: z.array(z.string().regex(/^[a-zA-Z0-9_.-]+$/)).default([]),
  cookieNames: z.array(z.string().regex(/^[a-zA-Z0-9_.-]+$/)).default([]),
});

export const configSchema = z.object({
  starterVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
  mode: z.enum(["preview", "production"]),
  origin: originSchema,
  locale: z.string().refine((value) => {
    try {
      Intl.getCanonicalLocales(value);
      return true;
    } catch {
      return false;
    }
  }, "Use a BCP 47 locale."),
  content: z.object({
    provider: z.enum(["local", "sanity", "payload"]),
    localFile: z.string().regex(/^(?:[a-z0-9-]+\/)*[a-z0-9-]+\.json$/),
  }),
  design: z.object({
    theme: z.string().regex(/^[a-z][a-z0-9-]+$/),
    layout: z.enum(["studio", "portfolio", "editorial"]),
    publicStyleGuide: z.boolean(),
  }),
  features: z.object({ llms: z.boolean(), feed: z.boolean(), search: z.boolean() }),
  contact: z.discriminatedUnion("mode", [
    z.object({ mode: z.literal("off") }),
    z.object({ mode: z.literal("preview") }),
    z.object({ mode: z.literal("worker"), siteKey: z.string().min(1) }),
  ]),
  privacy: z.object({
    mode: z.enum(["off", "opt-in"]),
    revision: z.number().int().min(1),
    integrations: z.array(integrationSchema),
  }),
  budgets: z.object({
    pageBytes: z.number().int().positive(),
    scriptBytes: z.number().int().positive(),
    styleBytes: z.number().int().positive(),
  }),
}).superRefine((config, ctx) => {
  const { privacy } = config;
  if (privacy.integrations.length && privacy.mode !== "opt-in") {
    ctx.addIssue({ code: "custom", path: ["privacy", "mode"], message: "Optional integrations require opt-in consent." });
  }
  if (new Set(privacy.integrations.map(({ id }) => id)).size !== privacy.integrations.length) {
    ctx.addIssue({ code: "custom", path: ["privacy", "integrations"], message: "Integration IDs must be unique." });
  }
});

export type SiteConfig = z.input<typeof configSchema>;
export type ResolvedConfig = z.output<typeof configSchema>;
export type Integration = z.output<typeof integrationSchema>;
