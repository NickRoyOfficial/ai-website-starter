import { existsSync } from "node:fs";
import { inspectOutput } from "@nickroyofficial/starter-checks/output";
import { resolveSite } from "../src/lib/site.ts";

if (existsSync(".env")) process.loadEnvFile(".env");

const result = await inspectOutput(process.argv[2] ?? "dist", resolveSite());
if (result.problems.length) {
  console.error(result.problems.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Checked " + result.pages + " HTML pages, internal links, and asset budgets (" +
    result.scriptBytes + " JS bytes, " + result.styleBytes + " CSS bytes).");
}
