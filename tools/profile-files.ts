import { readFile } from "node:fs/promises";
import { configSchema } from "../src/lib/config.ts";
import { contentSchema } from "../src/lib/content-schema.ts";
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

export async function profileFiles(profile: ProfileName, input: { name?: string; goal?: string; origin?: string; componentReference?: string } = {}) {
  const preset = profiles[profile];
  const name = input.name ?? preset.example;
  const goal = input.goal ?? preset.goal;
  const content = JSON.parse(await readFile("content/fixtures/" + profile + ".json", "utf8"));
  content.settings.name = name;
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
