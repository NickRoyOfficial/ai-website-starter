import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schema.ts";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
const dataset = process.env.SANITY_STUDIO_DATASET;
if (!projectId || !dataset) throw new Error("Set SANITY_STUDIO_PROJECT_ID and SANITY_STUDIO_DATASET.");

export default defineConfig({
  name: "website",
  title: "Website content",
  projectId,
  dataset,
  plugins: [structureTool({
    structure: (S) => S.list().title("Content").items([
      S.listItem().title("Site settings").id("site-settings").child(
        S.document().schemaType("siteSettings").documentId("site-settings")),
      ...S.documentTypeListItems().filter((item) => item.getId() !== "siteSettings"),
    ]),
  })],
  schema: { types: schemaTypes },
});
