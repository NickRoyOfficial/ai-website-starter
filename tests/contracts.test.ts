import assert from "node:assert/strict";
import test from "node:test";
import { loadContent } from "../src/lib/content.ts";
import { contentSchema } from "../src/lib/content-schema.ts";
import { renderMarkdown } from "../src/lib/markup.ts";
import { productionIssues } from "../src/lib/production.ts";
import { resolveSite } from "../src/lib/site.ts";
import { handleContact } from "../worker/contact.ts";

test("rejects duplicate or reserved routes and unknown navigation", async () => {
  const site = resolveSite({ SITE_FIXTURE: "studio" });
  const content = await loadContent(site, { env: {} });
  assert.equal(contentSchema.safeParse(content).success, true);
  assert.equal(contentSchema.safeParse({ ...content, pages: [...content.pages, content.pages[0]] }).success, false);
  content.settings.nav.push({ label: "Missing", path: "/missing/" });
  assert.equal(contentSchema.safeParse(content).success, false);
  assert.ok(productionIssues(site, content).some((issue) => issue.location === "settings.sample"));
});

test("sanitizes CMS markup and keeps normal links", () => {
  const html = renderMarkdown('[Read more](/work/) <script>alert(1)</script> [Bad](javascript:alert(1)) <img src="x" onerror="alert(1)">');
  assert.match(html, /href="\/work\/"/);
  assert.doesNotMatch(html, /script|javascript:|onerror|<img/);
});

test("Sanity and Payload normalize to the local content contract", async () => {
  const site = resolveSite({ SITE_FIXTURE: "studio" });
  const local = await loadContent(site, { env: {} });
  const sanity = await loadContent({ ...site, content: { ...site.content, provider: "sanity" } }, {
    env: { SANITY_PROJECT_ID: "starter", SANITY_DATASET: "production" },
    request: async (input) => {
      assert.equal(new URL(String(input)).searchParams.get("perspective"), "published");
      return Response.json({ result: local });
    },
  });
  assert.deepEqual(sanity, local);
  const payloadSite = { ...site, content: { ...site.content, provider: "payload" as const } };
  const payload = await loadContent(payloadSite, {
    env: { PAYLOAD_URL: "https://cms.example.com" },
    request: async (input) => {
      const url = new URL(String(input));
      assert.equal(url.searchParams.has("draft"), false);
      if (url.pathname.startsWith("/api/globals/")) return Response.json({ ...local.settings, logo: { src: null } });
      const rows = {
        "/api/website-pages": local.pages.map(({ id, updatedAt, ...page }) => ({ ...page, portableId: id, contentUpdatedAt: updatedAt, cta: page.cta ?? { label: null, path: null } })),
        "/api/site-policies": local.policies.map(({ id, ...policy }) => ({ ...policy, policyId: id })),
        "/api/site-redirects": local.redirects.map((entry) => ({ ...entry, status: String(entry.status) })),
      };
      return Response.json({ docs: rows[url.pathname as keyof typeof rows], page: 1, hasNextPage: false });
    },
  });
  assert.deepEqual(payload, local);
  await assert.rejects(loadContent({ ...payloadSite, mode: "production" }, { drafts: true }), /Drafts/);
});

test("contact Worker validates origin, rate and challenge before delivery", async () => {
  const site = { origin: "https://site.example", live: true };
  const env = { TURNSTILE_SECRET: "testing", RESEND_API_KEY: "testing", CONTACT_FROM: "forms@site.example",
    CONTACT_TO: "owner@site.example", CONTACT_LIMITER: { limit: async () => ({ success: true }) } };
  const request = (origin = site.origin) => new Request(site.origin + "/api/contact", {
    method: "POST", headers: { origin, accept: "application/json", "cf-connecting-ip": "192.0.2.1" },
    body: new URLSearchParams({ name: "Test Visitor", email: "visitor@example.com", message: "A legitimate enquiry for testing.", "cf-turnstile-response": "test-token" }),
  });
  const calls: string[] = [];
  const provider: typeof fetch = async (input, init) => {
    calls.push(String(input));
    if (String(input).includes("/siteverify")) return Response.json({ success: true, action: "contact", hostname: "site.example" });
    assert.equal(JSON.parse(String(init?.body)).reply_to, "visitor@example.com");
    return Response.json({ id: "test-message" });
  };
  assert.equal((await handleContact(request("https://elsewhere.example"), env, site, provider)).status, 403);
  assert.equal((await handleContact(request(), { ...env, CONTACT_LIMITER: { limit: async () => ({ success: false }) } }, site, provider)).status, 429);
  assert.equal((await handleContact(request(), env, site, async () => Response.json({ success: false }))).status, 400);
  assert.equal(calls.length, 0);
  assert.equal((await handleContact(request(), env, site, provider)).status, 200);
  assert.equal(calls.length, 2);
});
