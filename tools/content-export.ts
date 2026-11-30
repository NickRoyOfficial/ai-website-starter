import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { resolveSite } from "../src/lib/site.ts";
import { loadContent } from "../src/lib/content.ts";
import { contentSchema } from "../src/lib/content-schema.ts";

const { values: options, positionals } = parseArgs({ allowPositionals: true, options: {
  compare: { type: "string" },
} });
const [output] = positionals;
if (positionals.length > 1 || (output && options.compare)) {
  throw new Error("Use pnpm content:export [file] or pnpm content:export --compare file.");
}
if (existsSync(".env")) process.loadEnvFile(".env");
const content = await loadContent(resolveSite());
if (options.compare) {
  const previous = contentSchema.parse(JSON.parse(await readFile(options.compare, "utf8")));
  const changes = [];
  if (!isDeepStrictEqual(previous.settings, content.settings)) changes.push("Site settings or navigation");
  changes.push(...changedRecords("Page", previous.pages, content.pages, (page) => page.id));
  changes.push(...changedRecords("Policy", previous.policies, content.policies, (policy) => policy.id));
  changes.push(...changedRecords("Redirect", previous.redirects, content.redirects, (redirect) => redirect.from));
  if (changes.length) {
    console.error("Published content differs from the saved snapshot:\n" + changes.join("\n"));
    process.exitCode = 1;
  } else {
    console.log("Published content matches the saved snapshot.");
  }
} else {
  const exported = JSON.stringify(content, null, 2) + "\n";
  if (output) {
    await writeFile(output, exported, { flag: "wx", mode: 0o600 });
    console.log("Published content exported to " + output + ".");
  } else {
    process.stdout.write(exported);
  }
}

function changedRecords<Item>(label: string, before: Item[], after: Item[], keyOf: (item: Item) => string) {
  const saved = new Map(before.map((item) => [keyOf(item), item]));
  const current = new Map(after.map((item) => [keyOf(item), item]));
  return [...new Set([...saved.keys(), ...current.keys()])].sort().flatMap((key) => {
    if (!current.has(key)) return [label + " " + key + " is missing."];
    if (!saved.has(key)) return [label + " " + key + " was added."];
    if (!isDeepStrictEqual(saved.get(key), current.get(key))) return [label + " " + key + " changed."];
    return [];
  });
}
