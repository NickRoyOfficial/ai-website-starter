import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { load } from "cheerio";
import { z } from "zod";
import { loadContent } from "../src/lib/content.ts";
import { productionIssues } from "../src/lib/production.ts";
import { resolveSite } from "../src/lib/site.ts";

const reportSchema = z.object({
  reviews: z.object({ content: z.string(), accessibility: z.string(), privacy: z.string(), deployment: z.string(), recovery: z.string(), formDelivery: z.string() }),
  policyExceptions: z.object({ privacy: z.string().optional(), terms: z.string().optional(), cookies: z.string().optional() }),
});

type Finding = { status: "passed" | "failed" | "needs-review" | "not-applicable"; location: string; message: string };
const findings: Finding[] = [];
const log = (status: Finding["status"], location: string, message: string) => findings.push({ status, location, message });
const options = new Set(process.argv.slice(2));
if (existsSync(".env")) process.loadEnvFile(".env");
try {
  const site = resolveSite();
  const content = await loadContent(site);
  const checklist = reportSchema.parse(JSON.parse(await readFile("project/launch.json", "utf8")));
  log(site.mode === "production" ? "passed" : "failed", "site.config.ts > mode",
    site.mode === "production" ? "Production configuration selected." : "Switch to production after project review.");
  const issues = productionIssues(site, content);
  issues.forEach(({ location, message }) => log("failed", location, message));
  if (!issues.length) log("passed", "site.config.ts and content", "Core production checks passed.");
  for (const id of ["privacy", "terms", "cookies"] as const) {
    const policy = content.policies.find((entry) => entry.id === id);
    const exception = checklist.policyExceptions[id]?.trim();
    if (policy?.status === "reviewed") log("passed", "/" + id + "/", "Policy reviewed by " + policy.reviewedBy + ".");
    else if (exception) log("not-applicable", "/" + id + "/", exception);
    else log("needs-review", "/" + id + "/", "Record an applicable reviewed notice or explain its scope in project/launch.json.");
  }
  if (site.privacy.mode === "opt-in" && !site.privacy.integrations.length) {
    log("not-applicable", "Privacy controls", "No optional integrations configured.");
  }
  for (const [name, note] of Object.entries(checklist.reviews)) {
    if (name === "formDelivery" && site.contact.mode === "off") {
      log("not-applicable", "project/launch.json > reviews.formDelivery", "Worker delivery is disabled.");
    } else {
      log(note.trim() ? "passed" : "needs-review", "project/launch.json > reviews." + name,
        note.trim() || "Record the review evidence.");
    }
  }
  if (options.has("--live")) {
    if (site.mode !== "production" || issues.length) {
      log("needs-review", "Live site", "Complete production configuration before probing the public domain.");
    } else {
      const paths = ["/", "/robots.txt", "/sitemap.xml", "/__starter_missing_route__/"];
      const results = await Promise.all(paths.map(async (path) => {
        try {
          const result = await fetch(new URL(path, site.origin), { redirect: "manual", signal: AbortSignal.timeout(12_000) });
          const body = await result.text();
          const shouldIndex = content.pages.find((page) => page.path === "/")?.index;
          const robots = load(body)('meta[name="robots"]').attr("content") ?? "";
          const htmlOk = load(body)('link[rel="canonical"]').attr("href") === site.origin + "/" &&
            robots === (shouldIndex ? "index,follow" : "noindex,follow") &&
            (!shouldIndex || !/noindex/i.test(result.headers.get("x-robots-tag") ?? ""));
          const checks: Record<string, boolean> = {
            "/": result.status === 200 && htmlOk,
            "/robots.txt": result.status === 200 && body.includes("Sitemap: " + site.origin + "/sitemap.xml") && !/^Disallow:\s*\/\s*$/m.test(body),
            "/sitemap.xml": result.status === 200 && body.includes("<urlset") && body.includes(site.origin + "/"),
            "/__starter_missing_route__/": result.status === 404,
          };
          return { path, passed: checks[path], message: "HTTP " + result.status + " and " + (checks[path] ? "expected" : "unexpected") + " response." };
        } catch {
          return { path, passed: false, message: "The route could not be reached." };
        }
      }));
      for (const result of results) log(result.passed ? "passed" : "failed", result.path, result.message);
    }
  } else {
    log("needs-review", "Live site", "Run pnpm launch:check --live after deployment.");
  }
} catch (error) {
  log("failed", "Project configuration", error instanceof Error ? error.message : String(error));
}

const blocking = findings.some((item) => item.status === "failed" ||
  (item.status === "needs-review" && (options.has("--live") || item.location !== "Live site")));
if (options.has("--json")) console.log(JSON.stringify({ blocking, findings }, null, 2));
else for (const item of findings) console.log("[" + item.status + "] " + item.location + " " + item.message);
process.exitCode = blocking ? 1 : 0;
