import rawConfig from "../../site.config.ts";
import { configSchema } from "./config.ts";
import { isProfile, starterConfig } from "./profiles.ts";

export function resolveSite(env: Record<string, string | undefined> = process.env) {
  const selection = env.SITE_FIXTURE;
  if (!selection) return configSchema.parse(rawConfig);
  const profile = selection === "consent" ? "studio" : selection;
  if (!isProfile(profile)) throw new Error("Unknown SITE_FIXTURE. Use studio, portfolio, editorial, or consent.");

  const fixture = starterConfig(profile);
  fixture.content.localFile = "fixtures/" + profile + ".json";
  fixture.budgets = rawConfig.budgets;
  if (selection === "consent") {
    fixture.privacy = {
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
    };
  }
  return configSchema.parse(fixture);
}

export const site = resolveSite();
