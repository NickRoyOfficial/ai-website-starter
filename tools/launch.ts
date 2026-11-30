import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { inspectReviews, probeLiveSite, type Finding } from "@nickroyofficial/starter-checks/launch";
import { loadContent } from "../src/lib/content.ts";
import { productionIssues } from "../src/lib/production.ts";
import { resolveSite } from "../src/lib/site.ts";

const { values: options } = parseArgs({ options: {
  live: { type: "boolean" },
  json: { type: "boolean" },
} });
const findings: Finding[] = [];
const automated = (passed: boolean, location: string, message: string) => {
  findings.push({ status: passed ? "passed" : "failed", source: "automated", location, message, blocking: !passed });
};

if (existsSync(".env")) process.loadEnvFile(".env");
try {
  const site = resolveSite();
  const env = { ...process.env };
  delete env.STARTER_BUILD_SNAPSHOT;
  const content = await loadContent(site, { env });

  automated(site.mode === "production", "site.config.ts > mode",
    site.mode === "production" ? "Production configuration selected." : "Switch to production after project review.");
  const issues = productionIssues(site, content);
  issues.forEach(({ location, message }) => automated(false, location, message));
  if (!issues.length) automated(true, "site.config.ts and content", "Core production checks passed.");

  const checklist = JSON.parse(await readFile("project/launch.json", "utf8"));
  findings.push(...inspectReviews(checklist, { policies: content.policies, contactMode: site.contact.mode, live: Boolean(options.live) }));
  if (!site.privacy.integrations.length) {
    findings.push({ status: "not-applicable", source: "automated", location: "Privacy controls",
      message: "No optional integrations configured.", blocking: false });
  }

  if (options.live && site.mode === "production" && !issues.length) {
    findings.push(...await probeLiveSite(site.origin, Boolean(content.pages.find((page) => page.path === "/")?.index)));
  } else {
    findings.push({ status: "needs-review", source: "automated", location: "Live site", blocking: Boolean(options.live),
      message: options.live ? "Complete production configuration before probing the public domain." : "Run pnpm launch:check --live after deployment." });
  }
} catch (error) {
  automated(false, "Project configuration", error instanceof Error ? error.message : String(error));
}

const blocking = findings.some((item) => item.blocking);
if (options.json) console.log(JSON.stringify({ blocking, findings }, null, 2));
else for (const item of findings) console.log("[" + item.status + "] " + item.location + " " + item.message);
process.exitCode = blocking ? 1 : 0;
