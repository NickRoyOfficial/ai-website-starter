import type { SiteConfig } from "./config.ts";

export const profiles = {
  studio: {
    label: "Service business",
    example: "Northline Workshop",
    origin: "https://northline.example",
    theme: "northline",
    audience: "People looking for a service and deciding whether to get in touch",
    goal: "Request a quote",
    direction: "Warm paper, forest green, serif headings, generous spacing",
    contact: true,
    feed: true,
  },
  portfolio: {
    label: "Portfolio",
    example: "Rook Studio",
    origin: "https://rook-studio.example",
    theme: "portfolio",
    audience: "Prospective clients looking for relevant work",
    goal: "Send a project inquiry",
    direction: "Cool paper, navy type, cobalt accents, strong typography",
    contact: true,
    feed: false,
  },
  editorial: {
    label: "Editorial",
    example: "Field Notes",
    origin: "https://field-notes.example",
    theme: "editorial",
    audience: "Readers browsing articles and a publication archive",
    goal: "Read the latest articles",
    direction: "Lilac accent, serif body, centered masthead",
    contact: false,
    feed: true,
  },
} as const;

export type ProfileName = keyof typeof profiles;

export function isProfile(value: string): value is ProfileName {
  return Object.hasOwn(profiles, value);
}

export function starterConfig(profile: ProfileName): SiteConfig {
  const preset = profiles[profile];
  return {
    starterVersion: "0.3.0",
    mode: "preview",
    origin: preset.origin,
    locale: "en-US",
    content: { provider: "local", localFile: "site.json" },
    design: { theme: preset.theme, layout: profile, publicStyleGuide: false },
    features: { llms: true, feed: preset.feed, search: true },
    contact: { mode: preset.contact ? "preview" : "off" },
    privacy: { mode: "off", revision: 1, integrations: [] },
    budgets: { pageBytes: 90_000, scriptBytes: 45_000, styleBytes: 65_000 },
  };
}
