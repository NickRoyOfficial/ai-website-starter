import { resolve } from "node:path";
import { loadEnvFile } from "node:process";
import { existsSync } from "node:fs";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { APIError, buildConfig, type Access, type CollectionConfig, type Field, type GlobalConfig } from "payload";

const root = process.cwd();
if (existsSync(resolve(root, ".env"))) loadEnvFile(resolve(root, ".env"));

const secret = process.env.PAYLOAD_SECRET;
if (!secret || secret.length < 32) throw new Error("Set PAYLOAD_SECRET to at least 32 random characters.");
const url = process.env.PAYLOAD_DATABASE_URL;
if (!url) throw new Error("Set PAYLOAD_DATABASE_URL.");

type Role = "admin" | "publisher" | "editor" | "reader";
const role = (user: unknown): Role | undefined => (user as { role?: Role } | null)?.role;
const admin: Access = ({ req }) => role(req.user) === "admin";
const publish: Access = ({ req }) => ["admin", "publisher"].includes(role(req.user) ?? "");
const edit: Access = ({ req }) => ["admin", "publisher", "editor"].includes(role(req.user) ?? "");
const readPublished: Access = (args) => edit(args) || { _status: { equals: "published" } };
const reserved = /^\/(?:api|style-guide|404|privacy|terms|cookies|search|sitemap)(?:\/|$)/;

const requiredText = (name: string): Field => ({ name, type: "text", required: true });
const pathField = (name: string, unique = false): Field => ({
  name, type: "text", required: true, unique,
  validate: (value: unknown) => typeof value === "string" && /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*\/)*$/.test(value)
    ? true : "Use a rooted path with a trailing slash.",
});
const links = (): Field[] => [requiredText("label"), pathField("path")];
const image = (name: string): Field => ({
  name, type: "group",
  fields: [
    { name: "upload", type: "relationship", relationTo: "media" },
    { name: "src", type: "text", label: "URL or public asset path" },
    { name: "alt", type: "text" },
    { name: "width", type: "number", min: 1 },
    { name: "height", type: "number", min: 1 },
  ],
});
const body: Field = { name: "body", label: "Body (Markdown)", type: "textarea" };
const sectionHeading = () => [requiredText("sectionId"), requiredText("heading")];
const optionalLink = (name: string): Field => ({
  name, type: "group", fields: [{ name: "label", type: "text" }, { name: "path", type: "text" }],
});
const sections: Field = {
  name: "sections", type: "blocks",
  blocks: [
    {
      slug: "cards", labels: { singular: "Cards", plural: "Cards" },
      fields: [
        ...sectionHeading(),
        { name: "items", type: "array", minRows: 1, required: true, fields: [
          requiredText("title"), requiredText("summary"), optionalLink("link"),
        ] },
      ],
    },
    {
      slug: "faq", labels: { singular: "FAQ", plural: "FAQs" },
      fields: [
        ...sectionHeading(),
        { name: "items", type: "array", minRows: 1, required: true, fields: [
          requiredText("question"), { name: "answer", label: "Answer (Markdown)", type: "textarea", required: true },
        ] },
      ],
    },
    {
      slug: "cta", labels: { singular: "Call to action", plural: "Calls to action" },
      fields: [...sectionHeading(), body, { name: "action", type: "group", fields: links() }],
    },
  ],
};

async function triggerBuild() {
  const configured = process.env.PAYLOAD_DEPLOY_HOOK_URL;
  if (!configured) return;
  try {
    const hook = new URL(configured);
    if (hook.origin !== "https://api.cloudflare.com" || !/^\/client\/v4\/workers\/builds\/deploy_hooks\/[A-Za-z0-9_-]+$/.test(hook.pathname)) {
      throw new Error("Invalid hook URL.");
    }
    const response = await fetch(hook, { method: "POST", redirect: "error", signal: AbortSignal.timeout(5_000) });
    if (!response.ok) throw new Error("Hook rejected.");
  } catch {
    // The CMS save already succeeded. Log a retryable failure without the hook secret.
    console.error("Website rebuild could not be queued. Retry through Workers Builds.");
  }
}

function previewUrl(document: Record<string, unknown>) {
  const origin = process.env.PAYLOAD_PREVIEW_ORIGIN;
  return origin && typeof document.path === "string" ? new URL(document.path, origin).href : null;
}

const users: CollectionConfig = {
  slug: "users",
  auth: { useAPIKey: true, loginWithUsername: false },
  access: {
    admin: ({ req }) => Boolean(req.user) && role(req.user) !== "reader",
    read: (args) => admin(args) || (args.req.user ? { id: { equals: args.req.user.id } } : false),
    create: admin, update: admin, delete: admin,
  },
  fields: [{
    name: "role", type: "select", required: true, defaultValue: "editor",
    options: ["admin", "publisher", "editor", "reader"],
    access: { update: ({ req }) => role(req.user) === "admin", create: ({ req }) => !req.user || role(req.user) === "admin" },
  }],
  hooks: {
    beforeChange: [async ({ data, operation, req }) => {
      if (operation === "create" && !req.user) {
        const users = await req.payload.count({ collection: "users", overrideAccess: true, req });
        if (!users.totalDocs) data.role = "admin";
      }
      return data;
    }],
  },
};

const pages: CollectionConfig = {
  slug: "website-pages",
  admin: { useAsTitle: "title", preview: previewUrl },
  access: { read: readPublished, create: edit, update: edit, delete: publish },
  versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { ...requiredText("portableId"), unique: true } as Field,
    requiredText("title"),
    { name: "heading", type: "text" },
    requiredText("summary"),
    pathField("path", true),
    { name: "kind", type: "select", options: ["home", "page", "contact", "listing", "service", "work", "article"], required: true },
    { name: "collection", type: "select", options: ["service", "work", "article"] },
    body, image("image"), sections,
    optionalLink("cta"),
    { name: "publishedAt", type: "text", admin: { description: "YYYY-MM-DD" } },
    { name: "contentUpdatedAt", label: "Content updated date", type: "text", admin: { description: "YYYY-MM-DD" } },
    { name: "author", type: "text" },
    { name: "index", type: "checkbox", defaultValue: true },
    { name: "sample", type: "checkbox", defaultValue: false },
  ],
};

const policies: CollectionConfig = {
  slug: "site-policies",
  admin: { useAsTitle: "title" },
  access: { read: readPublished, create: edit, update: edit, delete: publish },
  versions: { drafts: true, maxPerDoc: 20 },
  fields: [
    { name: "policyId", type: "select", options: ["privacy", "terms", "cookies"], required: true, unique: true },
    requiredText("title"), body,
    { name: "status", type: "select", options: ["draft", "reviewed"], required: true, defaultValue: "draft" },
    { name: "effectiveDate", type: "text", admin: { description: "YYYY-MM-DD" } },
    { name: "reviewedBy", type: "text" },
  ],
};

for (const collection of [pages, policies]) {
  collection.hooks = {
    beforeChange: [({ data, originalDoc, req, context }) => {
      if (role(req.user) === "editor" && (data._status !== "draft" || context.unpublish === true)) {
        throw new APIError("Ask a publisher to publish or unpublish this entry.", 403);
      }
      if (data._status === "draft" && originalDoc?._status === "published" && role(req.user) === "editor" &&
        (req.query as Record<string, unknown>)?.draft !== "true" && (req.query as Record<string, unknown>)?.draft !== true) {
        throw new APIError("Use Save Draft for changes to a published entry.", 403);
      }
      return data;
    }],
    afterChange: [async ({ doc, previousDoc, req }) => {
      if (!req.context.starterSeed && (doc._status === "published" || (previousDoc?._status === "published" && role(req.user) !== "editor"))) await triggerBuild();
      return doc;
    }],
    afterDelete: [async ({ doc }) => { if (doc._status === "published") await triggerBuild(); return doc; }],
  };
}

const redirects: CollectionConfig = {
  slug: "site-redirects",
  access: { read: () => true, create: publish, update: publish, delete: publish },
  admin: { useAsTitle: "from" },
  fields: [
    pathField("from", true), pathField("to"),
    { name: "status", type: "select", options: ["301", "308"], defaultValue: "301", required: true },
  ],
  hooks: {
    beforeChange: [({ data }) => {
      if (reserved.test(data.from ?? "")) throw new APIError("Reserved redirect source.", 400);
      return data;
    }],
    afterChange: [async ({ doc, req }) => { if (!req.context.starterSeed) await triggerBuild(); return doc; }],
    afterDelete: [async ({ doc }) => { await triggerBuild(); return doc; }],
  },
};

const media: CollectionConfig = {
  slug: "media",
  upload: { staticDir: resolve(root, "data/media"), mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"], filesRequiredOnCreate: true },
  access: { read: () => true, create: edit, update: publish, delete: publish },
  fields: [requiredText("alt")],
};

const settings: GlobalConfig = {
  slug: "site-settings",
  access: { read: () => true, update: publish },
  versions: { max: 20 },
  fields: [
    requiredText("name"), requiredText("description"),
    { name: "nav", type: "array", fields: links(), defaultValue: [] },
    { name: "contactEmail", type: "email" },
    image("logo"), image("shareImage"),
    { name: "businessType", type: "select", options: ["Organization", "LocalBusiness"], defaultValue: "Organization" },
    { name: "sample", type: "checkbox", defaultValue: false },
  ],
  hooks: { afterChange: [async ({ doc, req }) => { if (!req.context.starterSeed) await triggerBuild(); return doc; }] },
};

export default buildConfig({
  secret,
  db: sqliteAdapter({ client: { url }, migrationDir: resolve(root, "migrations"), push: process.env.NODE_ENV !== "production" }),
  admin: { user: "users", importMap: { baseDir: root } },
  collections: [users, pages, policies, redirects, media],
  globals: [settings],
  graphQL: { disable: true },
  telemetry: false,
  cors: process.env.PAYLOAD_CORS_ORIGIN ? [process.env.PAYLOAD_CORS_ORIGIN] : [],
});
