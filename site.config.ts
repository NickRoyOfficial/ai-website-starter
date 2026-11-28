import type { SiteConfig } from "./src/lib/config.ts";

const config: SiteConfig = {
  "starterVersion": "0.2.0",
  "mode": "preview",
  "origin": "https://northline.example",
  "locale": "en-US",
  "content": {
    "provider": "local",
    "localFile": "site.json"
  },
  "design": {
    "theme": "northline",
    "layout": "studio",
    "publicStyleGuide": false
  },
  "features": {
    "llms": true,
    "feed": true,
    "search": true
  },
  "contact": {
    "mode": "preview"
  },
  "privacy": {
    "mode": "off",
    "revision": 1,
    "integrations": []
  },
  "budgets": {
    "pageBytes": 90000,
    "scriptBytes": 45000,
    "styleBytes": 65000
  }
};

export default config;
