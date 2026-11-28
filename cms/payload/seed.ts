import { readFile } from "node:fs/promises";
import { getPayload } from "payload";
import config from "./payload.config.ts";
import { contentSchema } from "../../src/lib/content-schema.ts";

const input = process.argv[2] ?? "../../content/site.json";
const content = contentSchema.parse(JSON.parse(await readFile(input, "utf8")));
const payload = await getPayload({ config });
const context = { starterSeed: true };
let created = 0;

try {
  for (const { id, updatedAt, sections, ...page } of content.pages) {
    const match = await payload.count({ collection: "website-pages", where: { portableId: { equals: id } }, overrideAccess: true });
    if (match.totalDocs) continue;
    const blocks = sections.map(({ id, kind, ...section }) => ({ ...section, sectionId: id, blockType: kind }));
    await payload.create({
      collection: "website-pages", context, overrideAccess: true,
      data: { ...page, sections: blocks, portableId: id, contentUpdatedAt: updatedAt, _status: "published" },
    });
    created += 1;
  }
  for (const { id, ...policy } of content.policies) {
    const match = await payload.count({ collection: "site-policies", where: { policyId: { equals: id } }, overrideAccess: true });
    if (match.totalDocs) continue;
    await payload.create({ collection: "site-policies", data: { ...policy, policyId: id, _status: "published" }, context, overrideAccess: true });
    created += 1;
  }
  for (const redirect of content.redirects) {
    const match = await payload.count({ collection: "site-redirects", where: { from: { equals: redirect.from } }, overrideAccess: true });
    if (match.totalDocs) continue;
    await payload.create({ collection: "site-redirects", data: { ...redirect, status: String(redirect.status) }, context, overrideAccess: true });
    created += 1;
  }
  const settings = await payload.findGlobal({ slug: "site-settings", overrideAccess: true });
  if (!settings.name) {
    await payload.updateGlobal({ slug: "site-settings", data: content.settings, context, overrideAccess: true });
    created += 1;
  }
  console.log("Created " + created + " records. Existing records were preserved.");
} finally {
  await payload.destroy();
}
