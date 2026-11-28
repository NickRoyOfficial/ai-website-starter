import { readFile, writeFile } from "node:fs/promises";
import { contentSchema } from "../../src/lib/content-schema.ts";

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Usage: node seed.ts path/to/content.json path/to/seed.ndjson");
const { settings, pages, policies, redirects } = contentSchema.parse(JSON.parse(await readFile(input, "utf8")));
const ndjson = [
  { _id: "site-settings", _type: "siteSettings", ...settings, nav: settings.nav.map((link, i) => ({ ...link, _key: String(i) })) },
  ...pages.map(({ id, sections, ...page }) => ({
    _id: "page-" + id, _type: "websitePage", portableId: id, ...page,
    sections: sections.map(({ id, kind, ...section }) => ({
      _key: id, _type: kind, ...section,
      items: "items" in section ? section.items.map((item, index) => ({ ...item, _key: String(index) })) : undefined,
    })),
  })),
  ...policies.map(({ id, ...policy }) => ({ _id: "policy-" + id, _type: "sitePolicy", policyId: id, ...policy })),
  ...redirects.map((redirect, i) => ({ _id: "redirect-" + i, _type: "siteRedirect", ...redirect })),
].map((row) => JSON.stringify(row)).join("\n") + "\n";
await writeFile(output, ndjson, { flag: "wx", mode: 0o600 });
