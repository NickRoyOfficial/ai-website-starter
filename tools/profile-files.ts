import { readFile } from "node:fs/promises";
import { configSchema } from "../src/lib/config.ts";
import { contentSchema, type Content, type Page } from "../src/lib/content-schema.ts";
import { profiles, starterConfig, type ProfileName } from "../src/lib/profiles.ts";

export function formatJson(value: unknown) {
  return JSON.stringify(value, null, 2) + "\n";
}

function projectBrief(profile: ProfileName, name: string, goal: string, componentReference?: string) {
  const preset = profiles[profile];
  return [
    "# Project brief", "",
    "| Decision | Current brief |",
    "|---|---|",
    "| Project | " + name.replaceAll("|", "\\|") + " |",
    "| Profile | " + preset.label + " |",
    "| Audience | " + preset.audience + " |",
    "| Primary action | " + goal.replaceAll("|", "\\|") + " |",
    "| Visual direction | " + preset.direction + " |",
    "| Content source | Local |",
    "| Component reference | " + (componentReference ?? "Add the project’s repository URL or Markdown path.").replaceAll("|", "\\|") + " |",
    "| Content and assets | Replace the sample material with copy and assets approved for the project. |",
    "| Production domain and markets | Pending owner input |",
    "| Integrations and data handling | Record live providers and data flows before launch. |",
    "",
  ].join("\n");
}

function scaffoldContent(example: Content, name: string, description?: string): Content {
  const summary = description ?? "A website preview for " + name + ".";
  const pages = example.pages.flatMap((page): Page[] => {
    const base = { id: page.id, path: page.path, kind: page.kind, title: page.title, body: "", index: page.index, sample: true };
    switch (page.kind) {
      case "home":
        return [{ ...base, title: name, heading: name, summary, cta: page.cta }];
      case "listing": {
        const titles = { service: "Services", work: "Work", article: "Articles" };
        const title = titles[page.collection!];
        return [{ ...base, title, summary: "Add the entries for this collection.", collection: page.collection }];
      }
      case "page":
        return [{ ...base, title: "About " + name, summary: "Add the project’s background and approach." }];
      case "contact":
        return [{ ...base, title: "Contact " + name, summary: "Use the preview to check the inquiry flow." }];
      default:
        return [];
    }
  });
  return {
    settings: { name, description: summary, nav: example.settings.nav, businessType: example.settings.businessType, sample: true },
    pages,
    policies: example.policies,
    redirects: [],
  };
}

export async function profileFiles(profile: ProfileName, input: {
  name?: string; goal?: string; description?: string; origin?: string; componentReference?: string;
} = {}) {
  const preset = profiles[profile];
  const name = input.name ?? preset.example;
  const goal = input.goal ?? preset.goal;
  const example = JSON.parse(await readFile("content/fixtures/" + profile + ".json", "utf8"));
  const content = input.name || input.goal || input.description
    ? scaffoldContent(contentSchema.parse(example), name, input.description)
    : example;
  contentSchema.parse(content);
  const config = starterConfig(profile);
  if (input.origin) config.origin = input.origin;
  configSchema.parse(config);

  return {
    "site.config.ts": 'import type { SiteConfig } from "./src/lib/config.ts";\n\nconst config: SiteConfig = ' +
      formatJson(config).trimEnd() + ";\n\nexport default config;\n",
    "content/site.json": formatJson(content),
    "project/brief.md": projectBrief(profile, name, goal, input.componentReference),
  };
}
