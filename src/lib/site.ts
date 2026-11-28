import rawConfig from "../../site.config.ts";
import { configSchema } from "./config.ts";

export function resolveSite(env: Record<string, string | undefined> = process.env) {
  if (env.SITE_FIXTURE && !["studio", "editorial", "consent"].includes(env.SITE_FIXTURE)) {
    throw new Error("Unknown SITE_FIXTURE. Use studio, editorial, or consent.");
  }
  const fixture = {
    ...rawConfig, mode: "preview", origin: "https://northline.example", locale: "en-US",
    content: { provider: "local", localFile: "fixtures/studio.json" },
    design: { theme: "northline", layout: "studio", publicStyleGuide: false },
    features: { llms: true, feed: true, search: true },
    contact: { mode: "preview" },
    privacy: { mode: "off", revision: 1, integrations: [] },
  };
  if (env.SITE_FIXTURE === "studio") return configSchema.parse(fixture);
  if (env.SITE_FIXTURE === "editorial") {
    return configSchema.parse({
      ...fixture,
      origin: "https://field-notes.example",
      content: { provider: "local", localFile: "fixtures/editorial.json" },
      design: { ...fixture.design, theme: "editorial", layout: "editorial" },
    });
  }
  if (env.SITE_FIXTURE === "consent") {
    return configSchema.parse({
      ...fixture,
      privacy: {
        mode: "opt-in",
        revision: 1,
        integrations: [{
          id: "test-analytics",
          name: "Example analytics",
          provider: "Example",
          category: "analytics",
          kind: "script",
          url: "https://analytics.example/metrics.js",
          purpose: "Test the consent flow",
          data: "Page views",
          retention: "None in the test fixture",
          saleOrSharing: true,
        }],
      },
    });
  }
  return configSchema.parse(rawConfig);
}

export const site = resolveSite();
