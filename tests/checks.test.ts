import assert from "node:assert/strict";
import test from "node:test";
import { inspectReviews, probeLiveSite } from "@nickroyofficial/starter-checks/launch";
import { lintStyles } from "@nickroyofficial/starter-checks/styles";

test("design lint checks a token's role where it is used", () => {
  const design = {
    tokens: new Set(["type-hero", "space-6", "color-action", "headline-size"]),
    breakpoints: new Set(["stack"]),
    roles: { "headline-size": "type" },
  };
  assert.deepEqual(lintStyles("theme.css", [
    ".hero { font-size: var(--type-hero); padding: var(--space-6); background: var(--color-action); }",
    "@media (--stack) { .hero { font-size: var(--headline-size); } }",
  ].join("\n"), design), []);
  const results = lintStyles("page.astro", "<style>.hero { font-size: var(--space-6); color: var(--type-hero); font-size: 19px; }</style>", design);
  assert.match(results.join("\n"), /font-size cannot use --space-6/);
  assert.match(results.join("\n"), /color cannot use --type-hero/);
  assert.match(results.join("\n"), /font-size uses a raw design value: 19px/);
});

test("a placeholder, legacy note, empty reviewer, or future review cannot close a launch requirement", () => {
  const date = "2026-11-14";
  const record = { reviewer: "Owner", date, evidence: "Staging test message arrived at the project inbox." };
  const findings = inspectReviews({
    reviews: {
      content: "Looks good",
      accessibility: { ...record, evidence: "TODO: verify" },
      privacy: { ...record, reviewer: " " },
      deployment: { ...record, date: "2026-11-15" },
      formDelivery: record,
    },
    policyExceptions: { terms: "TODO: decide", cookies: { ...record, evidence: "Checked the deployed inventory for storage." } },
  }, { policies: [{ id: "privacy", status: "reviewed", reviewedBy: "TODO", effectiveDate: date }], contactMode: "worker", live: false, now: date });
  const finding = (location: string) => findings.find((item) => item.location === location);
  for (const name of ["content", "accessibility", "privacy", "deployment", "recovery"]) {
    assert.equal(finding("project/launch.json > reviews." + name)?.blocking, true);
  }
  assert.equal(finding("/privacy/")?.status, "needs-review");
  assert.equal(finding("/terms/")?.status, "needs-review");
  assert.equal(finding("/cookies/")?.status, "not-applicable");
  assert.equal(finding("project/launch.json > reviews.formDelivery")?.source, "manual");
  assert.equal(finding("project/launch.json > reviews.formDelivery")?.status, "reviewed");
  assert.equal(finding("project/launch.json > reviews.liveFormDelivery")?.blocking, false);
  const live = inspectReviews({ reviews: { formDelivery: record }, policyExceptions: {} },
    { policies: [], contactMode: "worker", live: true, now: date });
  assert.equal(live.find((item) => item.location.endsWith("liveFormDelivery"))?.blocking, true);
});

test("live probes detect wrong canonicals and sitemap entries without treating a 200 as a pass", async () => {
  const origin = "https://studio.example.com";
  const responses: Record<string, Response> = {
    "/": new Response('<link rel="canonical" href="https://old.example.com/"><meta name="robots" content="index,follow">'),
    "/robots.txt": new Response("User-agent: *\nSitemap: " + origin + "/sitemap.xml\n"),
    "/sitemap.xml": new Response("<urlset><url><loc>" + origin + "/about/</loc></url></urlset>"),
    "/__starter_missing_route__/": new Response(null, { status: 404 }),
  };
  const findings = await probeLiveSite(origin, true, async (url) => responses[new URL(String(url)).pathname]);
  assert.deepEqual(findings.map((item) => item.status), ["failed", "passed", "failed", "passed"]);
  assert.ok(findings.every((item) => item.source === "automated"));
});
