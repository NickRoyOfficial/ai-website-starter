import { readFile } from "node:fs/promises";
import { contentSchema, type Content } from "./content-schema.ts";
import type { ResolvedConfig } from "./config.ts";

type Env = Record<string, string | undefined>;
type Fetcher = typeof fetch;

export function contentPrerequisites(config: ResolvedConfig, env: Env, drafts = false) {
  if (config.content.provider === "sanity") {
    return ["SANITY_PROJECT_ID", "SANITY_DATASET", ...(drafts ? ["SANITY_READ_TOKEN"] : [])].filter((name) => !env[name]);
  }
  if (config.content.provider === "payload") {
    return ["PAYLOAD_URL", ...(drafts ? ["PAYLOAD_API_KEY"] : [])].filter((name) => !env[name]);
  }
  return [];
}

async function requestJson(url: URL, authorization: string | undefined, request: Fetcher) {
  const response = await request(url, {
    headers: authorization ? { Authorization: authorization, Accept: "application/json" } : { Accept: "application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error("Content provider returned HTTP " + response.status + " at " + url.pathname);
  return response.json();
}

const sanityImage = (name: string) => name + '{"src":coalesce(upload.asset->url,src),"width":coalesce(upload.asset->metadata.dimensions.width,width),"height":coalesce(upload.asset->metadata.dimensions.height,height),alt}';

const sanityProjection = [
  '"settings": *[_type == "siteSettings" && _id == "site-settings"][0]{name,description,nav[]{label,path},contactEmail,' + sanityImage("logo") + ',' + sanityImage("shareImage") + ',businessType,sample}',
  '"pages": *[_type == "websitePage"] | order(path asc){"id": portableId,path,kind,title,summary,body,heading,' + sanityImage("image") + ',cta{label,path},sections[]{"id":_key,"kind":_type,heading,body,items[]{title,summary,link{label,path},question,answer},action{label,path}},collection,publishedAt,updatedAt,author,index,sample}',
  '"policies": *[_type == "sitePolicy"] | order(policyId asc){"id": policyId,title,body,status,effectiveDate,reviewedBy}',
  '"redirects": *[_type == "siteRedirect"] | order(from asc){from,to,status}',
].join(",");

function removeUnsetFields(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(removeUnsetFields);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== null && item !== undefined).map(([name, item]) => [name, removeUnsetFields(item)]));
  }
  return value;
}

async function sanityContent(env: Env, drafts: boolean, request: Fetcher) {
  const project = env.SANITY_PROJECT_ID ?? "";
  const dataset = env.SANITY_DATASET ?? "";
  if (!/^[a-z0-9]+$/.test(project) || !/^[a-z0-9][a-z0-9_-]*$/.test(dataset)) {
    throw new Error("Set a valid SANITY_PROJECT_ID and SANITY_DATASET.");
  }
  const url = new URL("https://" + project + ".api.sanity.io/v2025-02-19/data/query/" + dataset);
  url.searchParams.set("perspective", drafts ? "drafts" : "published");
  url.searchParams.set("query", "{" + sanityProjection + "}");
  const auth = env.SANITY_READ_TOKEN ? "Bearer " + env.SANITY_READ_TOKEN : undefined;
  const result = await requestJson(url, auth, request);
  return removeUnsetFields(result.result);
}

async function payloadContent(env: Env, drafts: boolean, request: Fetcher) {
  const base = new URL(env.PAYLOAD_URL ?? "");
  const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
  if ((!loopback && base.protocol !== "https:") || !["http:", "https:"].includes(base.protocol) ||
    base.username || base.password || base.pathname !== "/" || base.search || base.hash) {
    throw new Error("Use an HTTPS Payload origin, or a loopback HTTP origin for local development.");
  }
  const auth = env.PAYLOAD_API_KEY ? "users API-Key " + env.PAYLOAD_API_KEY : undefined;
  const fetchEndpoint = (path: string, page?: number, publishedOnly = false) => {
    const url = new URL(path, base);
    url.searchParams.set("depth", "1");
    if (drafts) url.searchParams.set("draft", "true");
    if (publishedOnly) url.searchParams.set("where[_status][equals]", "published");
    if (page) {
      url.searchParams.set("limit", "100");
      url.searchParams.set("page", String(page));
      url.searchParams.set("sort", "id");
    }
    return requestJson(url, auth, request);
  };
  async function list(path: string, hasDrafts = false) {
    const publishedOnly = hasDrafts && !drafts;
    const documents: Record<string, unknown>[] = [];
    let page = 1;
    for (;;) {
      const result = await fetchEndpoint(path, page, publishedOnly);
      if (!Array.isArray(result.docs) || typeof result.hasNextPage !== "boolean" || result.page !== page) {
        throw new Error("Unexpected Payload collection response from " + path);
      }
      if (publishedOnly && result.docs.some((doc: Record<string, unknown>) => doc._status !== "published")) {
        throw new Error("Payload returned a non-published record from " + path);
      }
      documents.push(...result.docs);
      if (!result.hasNextPage) return documents;
      page += 1;
    }
  }
  const [settings, pages, policies, redirects] = await Promise.all([
    fetchEndpoint("/api/globals/site-settings"),
    list("/api/website-pages", true),
    list("/api/site-policies", true),
    list("/api/site-redirects"),
  ]);
  function normalizeImage(value: Record<string, unknown> | null | undefined) {
    if (!value) return undefined;
    const { upload, src, alt, width, height } = value;
    if (upload && typeof upload === "object" && "url" in upload && typeof upload.url === "string") {
      const document = upload as { url: string; alt?: string; width?: number; height?: number };
      return { src: new URL(document.url, base).href, alt: alt || document.alt, width: document.width, height: document.height };
    }
    return src ? { src, alt, width, height } : undefined;
  }
  function normalizeLink(value: unknown) {
    if (!value || typeof value !== "object") return undefined;
    return ("label" in value && value.label) || ("path" in value && value.path) ? value : undefined;
  }

  function normalizeSections(value: unknown) {
    if (!Array.isArray(value)) return value;
    return value.map(({ blockType, sectionId, items, ...section }) => ({
      ...section, id: sectionId, kind: blockType,
      items: blockType === "cards" && Array.isArray(items)
        ? items.map((item) => ({ ...item, link: normalizeLink(item.link) }))
        : items,
    }));
  }

  return removeUnsetFields({
    settings: { ...settings, logo: normalizeImage(settings.logo), shareImage: normalizeImage(settings.shareImage) },
    pages: pages.map(({ portableId, contentUpdatedAt, cta, image, sections, ...page }) => ({
      ...page, id: portableId, updatedAt: contentUpdatedAt, image: normalizeImage(image as Record<string, unknown>),
      cta: normalizeLink(cta), sections: normalizeSections(sections),
    })),
    policies: policies.map(({ policyId, ...policy }) => ({ ...policy, id: policyId })),
    redirects: redirects.map((redirect) => ({ ...redirect, status: Number(redirect.status) })),
  });
}

export async function loadContent(config: ResolvedConfig, options: { env?: Env; drafts?: boolean; request?: Fetcher } = {}): Promise<Content> {
  const { env = process.env, drafts = false, request = fetch } = options;
  if (drafts && config.mode === "production") throw new Error("Drafts require a local preview configuration.");
  const missing = contentPrerequisites(config, env, drafts);
  if (missing.length) throw new Error("Missing content environment variables: " + missing.join(", "));

  if (env.STARTER_BUILD_SNAPSHOT && !drafts) {
    return contentSchema.parse(JSON.parse(await readFile(env.STARTER_BUILD_SNAPSHOT, "utf8")));
  }

  let raw: unknown;
  switch (config.content.provider) {
    case "local":
      raw = JSON.parse(await readFile("content/" + config.content.localFile, "utf8"));
      break;
    case "sanity":
      raw = await sanityContent(env, drafts, request);
      break;
    case "payload":
      raw = await payloadContent(env, drafts, request);
      break;
  }

  const result = contentSchema.safeParse(raw);
  if (!result.success) {
    throw new Error("Invalid site content:\n" + result.error.issues.map((issue) =>
      "  " + issue.path.join(".") + ": " + issue.message).join("\n"));
  }
  return result.data;
}
