import { defineConfig } from "astro/config";
import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "./src/lib/site.ts";
import { loadContent } from "./src/lib/content.ts";
import { theme, writeTokenCss } from "./tools/theme.ts";
import { staticHeaders } from "./tools/headers.ts";

if (!Object.hasOwn(theme.themes, site.design.theme)) throw new Error("Unknown theme " + site.design.theme);

export default defineConfig({
  site: site.origin,
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "never" },
  server: { host: "127.0.0.1" },
  devToolbar: { enabled: false },
  vite: {
    build: { assetsInlineLimit: 0 },
    css: { postcss: { plugins: [{
      postcssPlugin: "starter-theme-breakpoints",
      AtRule: {
        media(rule) {
          const name = /^\(--([a-z0-9-]+)\)$/.exec(rule.params)?.[1];
          if (!name) return;
          const query = theme.breakpoints[name];
          if (!query) throw rule.error("Unknown theme breakpoint " + name);
          rule.params = query;
        },
      },
    }] } },
  },
  integrations: [{
    name: "starter-static-files",
    hooks: {
      "astro:config:setup": ({ injectRoute }) => {
        writeTokenCss();
        if (site.features.llms) injectRoute({ pattern: "/llms.txt", entrypoint: "./src/lib/feeds/llms.ts" });
        if (site.features.feed) injectRoute({ pattern: "/rss.xml", entrypoint: "./src/lib/feeds/rss.ts" });
      },
      "astro:build:done": async ({ dir }) => {
        const content = await loadContent(site);
        const redirects = content.redirects.flatMap(({ from, to, status }) => [
          from + " " + to + " " + status, from.slice(0, -1) + " " + to + " " + status,
        ]);
        await Promise.all([
          writeFile(resolve(fileURLToPath(dir), "_headers"), staticHeaders(site)),
          writeFile(resolve(fileURLToPath(dir), "_redirects"), redirects.join("\n") + "\n"),
        ]);
      },
    },
  }],
});
