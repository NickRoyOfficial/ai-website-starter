import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { resolveSite } from "../src/lib/site.ts";
import { loadContent } from "../src/lib/content.ts";

if (existsSync(".env")) process.loadEnvFile(".env");
const [output] = process.argv.slice(2);
const content = await loadContent(resolveSite());
const exported = JSON.stringify(content, null, 2) + "\n";
if (output) {
  await writeFile(output, exported, { flag: "wx", mode: 0o600 });
  console.log("Published content exported to " + output + ".");
} else {
  process.stdout.write(exported);
}
