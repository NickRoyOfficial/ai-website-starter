import { load } from "cheerio";
import { z } from "zod";

const policyIds = ["privacy", "terms", "cookies"];
const reviewLabels = {
  content: "Content and assets",
  accessibility: "Manual accessibility",
  privacy: "Privacy and consent behavior",
  deployment: "Deployment plan",
  recovery: "Recovery plan",
  formDelivery: "Staging form delivery",
  liveFormDelivery: "Production form delivery",
};
const placeholder = /\b(?:todo|tbd|fixme|lorem ipsum)\b|\{\{[^}]+\}\}|^(?:pending|n\/a|none|unknown|verify this|add evidence)[.!]?$/i;
const reviewText = z.string().trim().min(1).refine((value) => !placeholder.test(value));
const reviewRecord = z.object({
  reviewer: reviewText,
  date: z.iso.date(),
  evidence: reviewText,
});
const checklistSchema = z.object({
  reviews: z.partialRecord(z.enum(Object.keys(reviewLabels)), z.unknown()),
  policyExceptions: z.partialRecord(z.enum(policyIds), z.unknown()),
});

/**
 * @typedef {{ status: "passed" | "failed" | "reviewed" | "needs-review" | "not-applicable",
 *   source: "automated" | "manual", location: string, message: string, blocking: boolean }} Finding
 */

/**
 * @param {unknown} record
 * @param {string} now
 */
function verifiedRecord(record, now) {
  const parsed = reviewRecord.safeParse(record);
  return parsed.success && parsed.data.date <= now ? parsed.data : undefined;
}

/**
 * @param {unknown} raw
 * @param {{ policies: { id: string, status: "draft" | "reviewed", reviewedBy?: string, effectiveDate?: string }[],
 *   contactMode: "off" | "preview" | "worker", live: boolean, now?: string }} site
 * @returns {Finding[]}
 */
export function inspectReviews(raw, { policies, contactMode, live, now = new Date().toISOString().slice(0, 10) }) {
  const checklist = checklistSchema.parse(raw);
  /** @type {Finding[]} */
  const findings = [];
  for (const id of policyIds) {
    const policy = policies.find((entry) => entry.id === id);
    const exception = verifiedRecord(checklist.policyExceptions[id], now);
    const location = "/" + id + "/";
    if (policy?.status === "reviewed" && reviewText.safeParse(policy.reviewedBy).success && policy.effectiveDate) {
      findings.push({ status: "reviewed", source: "manual", location, blocking: false,
        message: "Recorded policy review by " + policy.reviewedBy + ". Effective " + policy.effectiveDate + "." });
    } else if (exception) {
      findings.push({ status: "not-applicable", source: "manual", location, blocking: false,
        message: exception.reviewer + " reviewed scope on " + exception.date + ". " + exception.evidence });
    } else {
      findings.push({ status: "needs-review", source: "manual", location, blocking: true,
        message: "Record a policy review or a dated scope exception with a reviewer and reason." });
    }
  }
  for (const [name, label] of Object.entries(reviewLabels)) {
    const location = "project/launch.json > reviews." + name;
    const formReview = name === "formDelivery" || name === "liveFormDelivery";
    const deferred = name === "liveFormDelivery" && !live;
    const review = verifiedRecord(checklist.reviews[name], now);
    if (formReview && contactMode === "off") {
      findings.push({ status: "not-applicable", source: "manual", location, blocking: false, message: "Worker delivery is disabled." });
    } else if (deferred) {
      findings.push({ status: "needs-review", source: "manual", location, blocking: false,
        message: "After deployment, verify delivery to the production inbox and record the result." });
    } else if (review) {
      findings.push({ status: "reviewed", source: "manual", location, blocking: false,
        message: label + " recorded by " + review.reviewer + " on " + review.date + ". " + review.evidence });
    } else {
      findings.push({ status: "needs-review", source: "manual", location, blocking: true,
        message: label + " requires a reviewer, review date, and evidence. Replace any legacy note or placeholder." });
    }
  }
  return findings;
}

/**
 * @param {string} origin
 * @param {boolean} shouldIndex
 * @param {typeof fetch} request
 * @returns {Promise<Finding[]>}
 */
export async function probeLiveSite(origin, shouldIndex, request = fetch) {
  const paths = ["/", "/robots.txt", "/sitemap.xml", "/__starter_missing_route__/"];
  return Promise.all(paths.map(async (path) => {
    try {
      const response = await request(new URL(path, origin), { redirect: "manual", signal: AbortSignal.timeout(12_000) });
      const body = await response.text();
      let passed = false;
      if (path === "/") {
        const $ = load(body);
        const directives = $('meta[name="robots"]').attr("content") ?? "";
        passed = response.status === 200 && $('link[rel="canonical"]').attr("href") === origin + "/" &&
          directives === (shouldIndex ? "index,follow" : "noindex,follow") &&
          (!shouldIndex || !/noindex/i.test(response.headers.get("x-robots-tag") ?? ""));
      } else if (path === "/robots.txt") {
        passed = response.status === 200 && body.split(/\r?\n/).some((line) => line.trim() === "Sitemap: " + origin + "/sitemap.xml") &&
          !/^\s*Disallow:\s*\/\s*$/mi.test(body);
      } else if (path === "/sitemap.xml") {
        const $ = load(body, { xmlMode: true });
        const home = $("urlset > url > loc").filter((_, element) => $(element).text().trim() === origin + "/");
        passed = response.status === 200 && $("urlset").length === 1 && home.length === (shouldIndex ? 1 : 0);
      } else {
        passed = response.status === 404;
      }
      return { status: passed ? "passed" : "failed", source: "automated", location: path, blocking: !passed,
        message: "HTTP " + response.status + " with " + (passed ? "expected" : "unexpected") + " response." };
    } catch {
      return { status: "failed", source: "automated", location: path, blocking: true, message: "The route could not be reached." };
    }
  }));
}
